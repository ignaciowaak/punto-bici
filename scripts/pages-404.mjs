// GitHub Pages no tiene reescrituras: 404.html manda a la app correcta
// (tienda o panel) con la ruta pedida en ?__r=, y la app la restaura.
import { rmSync, writeFileSync } from 'node:fs'

const base = (process.env.PAGES_BASE || '/punto-bici').replace(/\/$/, '')
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="UTF-8" />
<meta name="robots" content="noindex" />
<title>Punto Bici</title>
<script>
(function () {
  var b = '${base}', a = b + '/admin', p = location.pathname
  var app = p === a || p.indexOf(a + '/') === 0 ? a + '/' : b + '/'
  location.replace(app + '?__r=' + encodeURIComponent(p + location.search + location.hash))
})()
</script>
</head>
<body></body>
</html>
`
writeFileSync('dist/404.html', html)
rmSync('dist/admin/404.html', { force: true })
writeFileSync('dist/.nojekyll', '')
console.log('404.html listo para', base)
