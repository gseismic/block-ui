import { readFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import { filesIn } from './files.mjs';

/** 同时检查运行时和类型边；CSS 引用也属于依赖。 */
export function validateGraph(nodes, edges) {
  const errors = [], byId = new Map(nodes.map(node => [node.id, node]));
  if (byId.size !== nodes.length) errors.push('模块身份重复');
  const adjacency = new Map(nodes.map(node => [node.id, []]));
  for (const [from, to] of edges) {
    const source = byId.get(from), target = byId.get(to);
    if (!source || !target) { errors.push(`依赖未定义：${from} → ${to}`); continue; }
    if (target.layer > source.layer) errors.push(`向上依赖：${from} → ${to}`);
    if (source.owner !== target.owner && target.component && !source.dependencies?.includes(target.owner)) {
      errors.push(`组件依赖未声明：${from} → ${to}`);
    }
    adjacency.get(from).push(to);
  }
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) { errors.push(`依赖环：${id}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    adjacency.get(id)?.forEach(visit);
    visiting.delete(id); visited.add(id);
  }
  nodes.forEach(node => visit(node.id));
  return errors;
}

export async function inspectSource(sourceRoot) {
  const files = await filesIn(sourceRoot), errors = [], metadata = [];
  for (const file of files.filter(file => file.endsWith('/component.meta.json'))) {
    const value = JSON.parse(await readFile(file, 'utf8'));
    if (!value.id || !value.name || !value.domain || !value.entry || !value.css || ![2, 3, 4].includes(value.layer) || !Array.isArray(value.dependencies)
      || !Number.isInteger(value.budgetGzipBytes) || value.budgetGzipBytes <= 0) {
      errors.push(`无效组件元数据：${file}`);
    }
    metadata.push({ ...value, directory: path.dirname(file) });
  }
  if (new Set(metadata.map(item => item.id)).size !== metadata.length) errors.push('组件 ID 重复');
  if (new Set(metadata.map(item => item.name)).size !== metadata.length) errors.push('组件名称重复');
  const modules = files.filter(file => /\.(?:ts|tsx|css)$/.test(file));
  const byFile = new Map();
  for (const file of modules) {
    const component = metadata.find(item => file.startsWith(`${item.directory}/`));
    const relative = path.relative(sourceRoot, file).split(path.sep).join('/');
    const layer = component?.layer ?? (relative.startsWith('internal/behavior/') ? 1 : 0);
    if (!component && !relative.startsWith('internal/') && !relative.startsWith('theme/')) errors.push(`缺少组件元数据：${relative}`);
    byFile.set(file, { id: relative, owner: component?.name ?? relative, layer,
      component: Boolean(component), dependencies: component?.dependencies ?? [] });
  }
  const edges = [];
  for (const file of modules) {
    const source = await readFile(file, 'utf8'), refs = [];
    if (file.endsWith('.css')) {
      for (const match of source.matchAll(/@import\s+(?:url\(\s*(?:["']([^"']+)["']|([^\s)]+))\s*\)|["']([^"']+)["'])/g)) refs.push(match[1] ?? match[2] ?? match[3]);
      if (/url\(\s*["']?(?:https?:|\/\/)/.test(source)) errors.push(`远程样式资源：${file}`);
    } else {
      const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
      function walk(node) {
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) refs.push(node.moduleSpecifier.text);
        if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) refs.push(node.argument.literal.text);
        if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || node.expression.getText(ast) === 'require')) {
          const arg = node.arguments[0];
          if (arg && ts.isStringLiteral(arg)) refs.push(arg.text);
          else errors.push(`无法静态分析的动态依赖：${file}`);
        }
        ts.forEachChild(node, walk);
      }
      walk(ast);
    }
    for (const specifier of refs) {
      if (!specifier.startsWith('.')) {
        if (!/^(react|react-dom)(\/.*)?$/.test(specifier)) errors.push(`未批准外部依赖：${specifier}`);
        if (byFile.get(file).layer === 0) errors.push(`L0 引用外部模块：${specifier}`);
        continue;
      }
      const direct = path.resolve(path.dirname(file), specifier);
      const candidates = [direct, direct.replace(/\.js$/, '.ts'), direct.replace(/\.js$/, '.tsx')];
      const target = candidates.find(candidate => byFile.has(candidate));
      if (!target) { errors.push(`无法解析依赖：${file} → ${specifier}`); continue; }
      const a = byFile.get(file), b = byFile.get(target);
      if (a.owner !== b.owner && b.component && !/\/(index\.ts|style\.css)$/.test(target)) errors.push(`跨组件私有入口：${specifier}`);
      edges.push([a.id, b.id]);
    }
  }
  for (const component of metadata) {
    for (const dependency of component.dependencies) {
      if (!metadata.some(item => item.name === dependency)) errors.push(`未知组件依赖：${component.name} → ${dependency}`);
      if (!edges.some(([a,b]) => byFile.get(path.join(sourceRoot,a))?.owner === component.name && byFile.get(path.join(sourceRoot,b))?.owner === dependency)) errors.push(`声明与实际依赖不符：${component.name} → ${dependency}`);
    }
  }
  errors.push(...validateGraph([...byFile.values()], edges));
  // 文件图可能无环，但组件通过不同 TS/CSS 文件形成互相依赖；按 owner 再检查一次。
  const byId = new Map([...byFile.values()].map(module => [module.id, module]));
  const componentEdges = edges.flatMap(([from, to]) => {
    const source = byId.get(from), target = byId.get(to);
    return source.component && target.component && source.owner !== target.owner
      ? [[source.owner, target.owner]] : [];
  });
  const componentNodes = metadata.map(component => ({ ...component, id: component.name, owner: component.name, component: true }));
  errors.push(...validateGraph(componentNodes, componentEdges).map(error => `组件图：${error}`));
  return { components: metadata, modules: byFile.size, edges: edges.length, errors };
}
