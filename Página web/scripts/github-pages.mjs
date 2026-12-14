// Usa la misma ruta en la compilación y en la vista previa de GitHub Pages.
// El comando habitual de compilación conserva la raíz del servidor local.
const repo=process.env.GITHUB_REPOSITORY?.split('/')[1];
process.env.ATLAS_BASE||=repo?`/${repo}/`:'/Atlas_Parlamentario/';
await import('./astro.mjs');
