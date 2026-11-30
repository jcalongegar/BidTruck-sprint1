// =================================================================
// comun.js - Datos y funciones que usan todas las paginas
// Autor: equipo
// Origen de las tecnicas:
//   leerDatos: query.html del curso de formularios (location.search, split)
//   <script src>: JavaScript2.html      objetos y Math: JavaScript in One Page
// =================================================================

// Ciudades con sus coordenadas (latitud y longitud en grados)
var ciudades = {
  zaragoza:  {nombre: "Zaragoza",  lat: 41.649, lon: -0.888},
  madrid:    {nombre: "Madrid",    lat: 40.417, lon: -3.704},
  barcelona: {nombre: "Barcelona", lat: 41.387, lon:  2.170},
  sevilla:   {nombre: "Sevilla",   lat: 37.389, lon: -5.984},
  valencia:  {nombre: "Valencia",  lat: 39.470, lon: -0.376},
  bilbao:    {nombre: "Bilbao",    lat: 43.263, lon: -2.935}
}

// tarifa = euros por km. maxPales 0 = no lleva pales.
var vehiculos = {
  lona:        {nombre: "Lona (articulado)",        tarifa: 1.676, maxPales: 33, maxPeso: 24},
  frigorifico: {nombre: "Frigor&iacute;fico",       tarifa: 1.95,  maxPales: 33, maxPeso: 22},
  rigido:      {nombre: "Cami&oacute;n r&iacute;gido", tarifa: 1.35, maxPales: 18, maxPeso: 12},
  furgoneta:   {nombre: "Furgoneta",                tarifa: 0.95,  maxPales: 8,  maxPeso: 3.5},
  cisterna:    {nombre: "Cisterna",                 tarifa: 1.85,  maxPales: 0,  maxPeso: 25}
}

// factor = recargo sobre el precio. vehiculo = el que exige ("" = cualquiera menos cisterna)
var tipos = {
  general:     {nombre: "General paletizada",       factor: 1,    vehiculo: ""},
  fragil:      {nombre: "Fr&aacute;gil",            factor: 1.05, vehiculo: ""},
  refrigerada: {nombre: "Alimentaci&oacute;n refrigerada", factor: 1.08, vehiculo: "frigorifico"},
  granel:      {nombre: "L&iacute;quidos a granel", factor: 1.06, vehiculo: "cisterna"}
}

// Transportistas (datos simulados). precio = proporcion sobre el precio justo.
// zonas = viajes hechos con origen o destino en cada ciudad.
var transportistas = [
  {codigo: "duero", nombre: "Rutas Duero 012", perfil: "Aut&oacute;nomo", total: 40,
   precio: 0.956, puntualidad: 78, riesgo: 24.4, vehiculos: ["lona", "rigido"],
   zonas: {zaragoza: 22, madrid: 15, barcelona: 4, sevilla: 3, valencia: 2, bilbao: 18}},
  {codigo: "atlantico", nombre: "Transportes Atl&aacute;ntico 139", perfil: "Flota grande", total: 300,
   precio: 1.0007, puntualidad: 97, riesgo: 3.2, vehiculos: ["lona", "frigorifico", "cisterna"],
   zonas: {zaragoza: 41, madrid: 90, barcelona: 14, sevilla: 60, valencia: 20, bilbao: 75}},
  {codigo: "sur", nombre: "Trans Sur 154", perfil: "Flota grande", total: 180,
   precio: 1.1193, puntualidad: 95, riesgo: 3.5, vehiculos: ["lona", "frigorifico", "rigido"],
   zonas: {zaragoza: 12, madrid: 50, barcelona: 38, sevilla: 85, valencia: 46, bilbao: 6}},
  {codigo: "ebro", nombre: "Log&iacute;stica Ebro 087", perfil: "Flota mediana", total: 120,
   precio: 0.985, puntualidad: 91, riesgo: 8.6, vehiculos: ["rigido", "furgoneta", "cisterna"],
   zonas: {zaragoza: 64, madrid: 30, barcelona: 42, sevilla: 2, valencia: 16, bilbao: 28}},
  {codigo: "norte", nombre: "Norte Fr&iacute;o 061", perfil: "Flota mediana", total: 95,
   precio: 1.05, puntualidad: 93, riesgo: 6.1, vehiculos: ["frigorifico", "cisterna"],
   zonas: {zaragoza: 25, madrid: 22, barcelona: 17, sevilla: 4, valencia: 9, bilbao: 52}},
  {codigo: "levante", nombre: "Expr&eacute;s Levante 203", perfil: "Aut&oacute;nomo", total: 65,
   precio: 0.93, puntualidad: 86, riesgo: 14.8, vehiculos: ["furgoneta"],
   zonas: {zaragoza: 9, madrid: 12, barcelona: 27, sevilla: 5, valencia: 40, bilbao: 3}},
  {codigo: "centro", nombre: "Reparto Centro 118", perfil: "Flota mediana", total: 140,
   precio: 1.07, puntualidad: 96, riesgo: 4.3, vehiculos: ["furgoneta"],
   zonas: {zaragoza: 18, madrid: 88, barcelona: 13, sevilla: 24, valencia: 21, bilbao: 15}}
]

// Lee los datos que llegan en la URL: pagina.html?origen=madrid&km=631
// (los formularios GET escriben los espacios como +)
function leerDatos() {
  var d = {}
  var partes = window.location.search.substring(1).split("&")
  for (var i = 0; i < partes.length; i++) {
    var par = partes[i].split("=")
    if (par.length == 2) {
      var trozos = par[1].split("+")
      var valor = decodeURIComponent(trozos[0])
      for (var j = 1; j < trozos.length; j++) {
        valor = valor + " " + decodeURIComponent(trozos[j])
      }
      d[par[0]] = valor
    }
  }
  return d
}

// Pasa un texto a numero y admite coma decimal: "3,5" -> 3.5
function numero(texto) {
  var p = texto.split(",")
  if (p.length == 2) return (p[0] + "." + p[1]) * 1
  return texto * 1
}

// 1349 -> "1.349 EUR" (con el simbolo del euro)
function euros(n) {
  n = Math.round(n)
  var miles = Math.floor(n / 1000)
  var resto = n - miles * 1000
  if (miles == 0) return resto + " &euro;"
  var ceros = ""
  if (resto < 100) ceros = "0"
  if (resto < 10) ceros = "00"
  return miles + "." + ceros + resto + " &euro;"
}

// decimal(1.676, 2) -> "1,68"    decimal(24.4, 1) -> "24,4"
function decimal(x, cifras) {
  var signo = ""
  if (x < 0) {
    signo = "&minus;"
    x = -x
  }
  var r = Math.round(x * Math.pow(10, cifras))
  var entero = Math.floor(r / Math.pow(10, cifras))
  var resto = r - entero * Math.pow(10, cifras)
  var ceros = ""
  if (cifras == 2 && resto < 10) ceros = "0"
  return signo + entero + "," + ceros + resto
}

// "2026-11-30" -> "30-11-2026"
function fecha(texto) {
  var p = texto.split("-")
  return p[2] + "-" + p[1] + "-" + p[0]
}

// Comprueba una carga. Devuelve "" si esta bien, o el texto del error.
function errorCarga(d) {
  var v = vehiculos[d.vehiculo]
  var t = tipos[d.tipo]
  if (!ciudades[d.origen] || !ciudades[d.destino]) return "Elige la ciudad de origen y la de destino."
  if (d.origen == d.destino) return "El origen y el destino no pueden ser la misma ciudad."
  if (!v || !t) return "Elige el tipo de carga y el veh&iacute;culo."
  var km = numero(d.km)
  var pales = numero(d.pales)
  var peso = numero(d.peso)
  if (!(km >= 50 && km <= 3000)) return "La distancia debe ser un n&uacute;mero entre 50 y 3.000 km."
  if (t.vehiculo != "" && t.vehiculo != d.vehiculo) {
    return t.nombre + " solo puede viajar en: " + vehiculos[t.vehiculo].nombre + "."
  }
  if (t.vehiculo == "" && d.vehiculo == "cisterna") return "La cisterna solo admite l&iacute;quidos a granel."
  if (v.maxPales == 0 && pales != 0) return "La cisterna no lleva pal&eacute;s: escribe 0."
  if (v.maxPales > 0 && !(pales >= 1 && pales <= v.maxPales && pales == Math.round(pales))) {
    return v.nombre + ": el n&uacute;mero de pal&eacute;s debe ser un entero de 1 a " + v.maxPales + "."
  }
  if (!(peso > 0 && peso <= v.maxPeso)) {
    return v.nombre + ": el peso debe ser mayor que 0 y como m&aacute;ximo " + decimal(v.maxPeso, 1) + " t."
  }
  if (!d.recogida || !d.entrega) return "Indica la fecha de recogida y la de entrega."
  if (d.entrega < d.recogida) return "La entrega no puede ser anterior a la recogida."
  return ""
}

// Precio justo de una carga, con su desglose.
// En el prototipo es una formula sencilla que imita al modelo de Machine Learning.
function calcularPrecio(d) {
  var v = vehiculos[d.vehiculo]
  var p = {}
  p.ocupacion = numero(d.peso) / v.maxPeso
  if (v.maxPales > 0 && numero(d.pales) / v.maxPales > p.ocupacion) {
    p.ocupacion = numero(d.pales) / v.maxPales
  }
  p.base = numero(d.km) * v.tarifa
  p.ajusteOcupacion = p.base * (0.33 * p.ocupacion - 0.2)
  p.ajusteTipo = (p.base + p.ajusteOcupacion) * (tipos[d.tipo].factor - 1)
  p.central = p.base + p.ajusteOcupacion + p.ajusteTipo
  p.minimo = p.central * 0.956
  p.maximo = p.central * 1.06
  return p
}

// Ofertas de los transportistas que tienen el vehiculo pedido
function calcularOfertas(d) {
  var letras = ["A", "B", "C", "D", "E", "F", "G"]
  var central = calcularPrecio(d).central
  var lista = []
  for (var i = 0; i < transportistas.length; i++) {
    var t = transportistas[i]
    for (var j = 0; j < t.vehiculos.length; j++) {
      if (t.vehiculos[j] == d.vehiculo) {
        // experiencia en la ruta: la menor de sus dos ciudades
        var viajes = t.zonas[d.origen]
        if (t.zonas[d.destino] < viajes) viajes = t.zonas[d.destino]
        lista[lista.length] = {letra: letras[lista.length], datos: t, viajes: viajes,
                               precio: Math.round(central * t.precio)}
      }
    }
  }
  return lista
}

// Anade una caja (div) a otra. Se usa para dibujar la barra de precio.
function ponerCaja(padre, clase, ancho, contenido) {
  var caja = document.createElement("div")
  caja.setAttribute("class", clase)
  caja.innerHTML = contenido
  if (ancho > 0) caja.style.width = ancho + "px"
  padre.appendChild(caja)
}

// Dibuja la barra: tramo gris, rango justo en verde y un punto por cada marca.
// marcas = [{valor: 1290, letra: "A"}, ...]
function dibujarBarra(id, precio, marcas) {
  var barra = document.getElementById(id)
  barra.innerHTML = ""
  var total = 620
  var cortes = [{valor: precio.minimo, letra: ""}, {valor: precio.maximo, letra: ""}]
  for (var i = 0; i < marcas.length; i++) {
    cortes[i + 2] = {valor: marcas[i].valor, letra: marcas[i].letra, punto: true}
  }
  // ordenar los cortes de menor a mayor
  for (i = 0; i < cortes.length; i++) {
    for (var j = i + 1; j < cortes.length; j++) {
      if (cortes[j].valor < cortes[i].valor) {
        var cambio = cortes[i]
        cortes[i] = cortes[j]
        cortes[j] = cambio
      }
    }
  }
  var desde = cortes[0].valor * 0.97
  var hasta = cortes[cortes.length - 1].valor * 1.03
  cortes[cortes.length] = {valor: hasta, letra: ""}
  var anterior = desde
  for (i = 0; i < cortes.length; i++) {
    var ancho = Math.round((cortes[i].valor - anterior) / (hasta - desde) * total)
    var medio = (cortes[i].valor + anterior) / 2
    var clase = "tramo"
    if (medio > precio.minimo && medio < precio.maximo) clase = "tramo rango"
    if (ancho > 0) ponerCaja(barra, clase, ancho, "")
    if (cortes[i].punto) {
      var color = "bajo"
      if (cortes[i].valor < Math.round(precio.minimo) || cortes[i].valor > Math.round(precio.maximo)) color = "alto"
      ponerCaja(barra, "punto " + color, 0, cortes[i].letra + "<BR><span class='bola'>&#9679;</span>")
    }
    anterior = cortes[i].valor
  }
  document.getElementById(id + "Desde").innerHTML = euros(desde)
  document.getElementById(id + "Hasta").innerHTML = euros(hasta)
}

// Resumen de la carga en una linea
function resumenCarga(d) {
  var texto = ciudades[d.origen].nombre + " &rarr; " + ciudades[d.destino].nombre + " &middot; " +
              numero(d.km) + " km &middot; " + tipos[d.tipo].nombre + " &middot; " + vehiculos[d.vehiculo].nombre
  if (numero(d.pales) > 0) texto = texto + " &middot; " + numero(d.pales) + " pal&eacute;s"
  return texto + " &middot; " + decimal(numero(d.peso), 1) + " t"
}
