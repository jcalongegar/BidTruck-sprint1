// =================================================================
// ofertas.js - Pagina 3: ofertas, recomendacion TOPSIS y adjudicacion
// Autores: Laura Abad (ofertas y TOPSIS) y Patricio Benavides (adjudicar)
// =================================================================
var d = leerDatos()
var ofertas = []
var elegida = ""

// ----------------------------------------------------------------
// LAURA ABAD: ofertas y recomendacion (TOPSIS)
// ----------------------------------------------------------------

// perfil: [peso del precio, peso del riesgo, peso de la experiencia]
var perfiles = {
  precio:      [100, 0, 0],
  primero:     [70, 20, 10],
  equilibrado: [40, 45, 15],
  urgente:     [20, 50, 30]
}

// Tabla con las caracteristicas de cada transportista
function tablaOfertas() {
  var p = calcularPrecio(d)
  var html = "<TABLE class='ofertas'><TR class='cabeza'><TD>TRANSPORTISTA</TD><TD>PRECIO</TD>" +
    "<TD>VS. MERCADO</TD><TD>PUNTUALIDAD</TD><TD>VIAJES EN RUTA</TD>" +
    "<TD>RIESGO DE INCUMPLIR</TD><TD>PUNTUACI&Oacute;N</TD></TR>"
  for (var i = 0; i < ofertas.length; i++) {
    var o = ofertas[i]
    var dif = (o.precio - p.central) / p.central * 100
    var signo = ""
    if (dif >= 0) signo = "+"
    var color = "bajo"
    if (o.datos.riesgo > 10) color = "alto"
    html = html + "<TR id='fila" + i + "'><TD class='quien'><B>" + o.letra + " &middot; " + o.datos.nombre +
      "</B> <span id='estrella" + i + "'></span><BR><SMALL>" + o.datos.perfil + " &middot; " +
      o.datos.total + " viajes en BidTruck</SMALL></TD><TD><TT>" + euros(o.precio) +
      "</TT></TD><TD><TT>" + signo + decimal(dif, 1) + " %</TT></TD><TD><TT>" + o.datos.puntualidad +
      " %</TT></TD><TD><TT>" + o.viajes + "</TT></TD><TD class='" + color + "'><TT><B>" +
      decimal(o.datos.riesgo, 1) + " %</B></TT></TD><TD><div class='medidor'><div class='relleno' id='relleno" +
      i + "'></div></div><TT><B id='punt" + i + "'></B></TT></TD></TR>"
  }
  document.getElementById("tabla").innerHTML = html + "</TABLE>"

  var marcas = []
  for (i = 0; i < ofertas.length; i++) marcas[i] = {valor: ofertas[i].precio, letra: ofertas[i].letra}
  dibujarBarra("barra", p, marcas)
}

// TOPSIS: la mejor oferta es la mas cercana a la ideal y la mas lejana de la peor.
// pesos suman 1. Devuelve la puntuacion (0 a 1) de cada oferta.
function topsis(pesos) {
  var m = []
  var norma = [0, 0, 0]
  // 1. Matriz de criterios y normalizacion
  for (var i = 0; i < ofertas.length; i++) {
    m[i] = [ofertas[i].precio, ofertas[i].datos.riesgo, ofertas[i].viajes]
    for (var j = 0; j < 3; j++) norma[j] = norma[j] + m[i][j] * m[i][j]
  }
  // 2. Aplicar los pesos. Precio y riesgo en negativo: asi en los tres mas es mejor
  for (i = 0; i < m.length; i++) {
    for (j = 0; j < 3; j++) {
      m[i][j] = m[i][j] / Math.sqrt(norma[j]) * pesos[j]
      if (j < 2) m[i][j] = -m[i][j]
    }
  }
  // 3. Solucion ideal y peor solucion
  var ideal = []
  var peor = []
  for (j = 0; j < 3; j++) {
    ideal[j] = m[0][j]
    peor[j] = m[0][j]
    for (i = 1; i < m.length; i++) {
      if (m[i][j] > ideal[j]) ideal[j] = m[i][j]
      if (m[i][j] < peor[j]) peor[j] = m[i][j]
    }
  }
  // 4. Distancias y puntuacion
  var puntos = []
  for (i = 0; i < m.length; i++) {
    var dIdeal = 0
    var dPeor = 0
    for (j = 0; j < 3; j++) {
      dIdeal = dIdeal + Math.pow(m[i][j] - ideal[j], 2)
      dPeor = dPeor + Math.pow(m[i][j] - peor[j], 2)
    }
    puntos[i] = Math.sqrt(dPeor) / (Math.sqrt(dIdeal) + Math.sqrt(dPeor))
  }
  return puntos
}

// Al pulsar un perfil: mueve las barras
function ponerPerfil(nombre) {
  var f = document.prioridades
  f.pesoPrecio.value = perfiles[nombre][0]
  f.pesoRiesgo.value = perfiles[nombre][1]
  f.pesoExperiencia.value = perfiles[nombre][2]
  recalcular(nombre)
}

// Recalcula puntuaciones y recomendacion con los pesos de las barras
function recalcular(nombre) {
  var f = document.prioridades
  var pesos = [f.pesoPrecio.value * 1, f.pesoRiesgo.value * 1, f.pesoExperiencia.value * 1]
  var suma = pesos[0] + pesos[1] + pesos[2]
  var nombres = ["precio", "primero", "equilibrado", "urgente"]
  for (var k = 0; k < nombres.length; k++) {
    var perfil = nombres[k]
    var boton = document.getElementById("perfil-" + perfil)
    boton.style.backgroundColor = "#0e1525"
    boton.style.color = "#e6e9ef"
    if (perfil == nombre) {
      boton.style.backgroundColor = "#8fb0f0"
      boton.style.color = "#0e1525"
    }
  }
  if (suma == 0) {
    // los tres a 0: se reparten por igual
    pesos = [1, 1, 1]
    suma = 3
  }
  for (var j = 0; j < 3; j++) pesos[j] = pesos[j] / suma
  // El tercer porcentaje se calcula restando para que siempre sumen 100
  var pct = [Math.round(pesos[0] * 100), Math.round(pesos[1] * 100)]
  document.getElementById("pctPrecio").innerHTML = pct[0] + " %"
  document.getElementById("pctRiesgo").innerHTML = pct[1] + " %"
  document.getElementById("pctExperiencia").innerHTML = (100 - pct[0] - pct[1]) + " %"

  var puntos = topsis(pesos)
  var mejor = 0
  var barata = 0
  for (var i = 1; i < ofertas.length; i++) {
    if (puntos[i] > puntos[mejor]) mejor = i
    if (ofertas[i].precio < ofertas[barata].precio) barata = i
  }
  for (i = 0; i < ofertas.length; i++) {
    var fondo = "transparent"
    var estrella = ""
    var nota = ""
    if (i == mejor) {
      fondo = "#17423d"
      estrella = "&#9733;"
      nota = "&#9733; recomendada"
    }
    document.getElementById("fila" + i).style.backgroundColor = fondo
    document.getElementById("estrella" + i).innerHTML = estrella
    document.getElementById("nota" + i).innerHTML = nota
    document.getElementById("punt" + i).innerHTML = decimal(puntos[i], 2)
    document.getElementById("relleno" + i).style.width = Math.round(puntos[i] * 100) + "%"
  }

  var g = ofertas[mejor]
  var b = ofertas[barata]
  var texto = "<B>Recomendada: " + g.letra + " &middot; " + g.datos.nombre + ".</B> "
  if (mejor == barata) {
    texto = texto + "Es la oferta m&aacute;s barata, con un riesgo de incumplir del " +
      decimal(g.datos.riesgo, 1) + " %"
  } else {
    texto = texto + "Cuesta " + euros(g.precio - b.precio) + " m&aacute;s que la m&aacute;s barata"
    if (g.datos.riesgo < b.datos.riesgo) {
      texto = texto + ", pero su riesgo de incumplir baja del " + decimal(b.datos.riesgo, 1) + " % al " +
        decimal(g.datos.riesgo, 1) + " %"
    } else {
      texto = texto + " y su riesgo de incumplir es del " + decimal(g.datos.riesgo, 1) + " %"
    }
  }
  document.getElementById("textoRec").innerHTML = texto + ". Suma " + g.viajes + " viajes en esta ruta."
}

// ----------------------------------------------------------------
// PATRICIO BENAVIDES: elegir transportista y adjudicar
// ----------------------------------------------------------------

// Lista para elegir transportista
function tablaElegir() {
  var html = "<TABLE class='caja-adj'>"
  for (var i = 0; i < ofertas.length; i++) {
    var o = ofertas[i]
    html = html + "<TR id='elegir" + i + "'><TD><input type='radio' name='oferta' value='" + o.datos.codigo +
      "' onclick='elegir(" + i + ")'> <B>" + o.letra + " &middot; " + o.datos.nombre + "</B> <SMALL id='nota" + i +
      "'></SMALL></TD><TD><TT>" + euros(o.precio) + "</TT></TD><TD>riesgo " + decimal(o.datos.riesgo, 1) +
      " %</TD></TR>"
  }
  document.getElementById("lista").innerHTML = html + "</TABLE>"
}

// Al marcar un transportista
function elegir(n) {
  elegida = ofertas[n].datos.codigo
  for (var i = 0; i < ofertas.length; i++) {
    document.getElementById("elegir" + i).style.backgroundColor = "transparent"
  }
  document.getElementById("elegir" + n).style.backgroundColor = "#1d3460"
  document.getElementById("aviso").innerHTML = "Vas a adjudicar la carga a <B>" + ofertas[n].datos.nombre +
    "</B> por <B>" + euros(ofertas[n].precio) + "</B>."
}

// Al pulsar Adjudicar: si no hay ninguno marcado no deja pasar
function validarEleccion() {
  if (elegida == "") {
    document.getElementById("aviso").innerHTML = "<span class='alto'>Primero marca un transportista.</span>"
    return false
  }
  return true
}

// Campos ocultos para que los datos de la carga lleguen al contrato
function ponerOcultos() {
  var campos = ["origen", "destino", "km", "tipo", "vehiculo", "pales", "peso",
                "recogida", "entrega", "observaciones"]
  for (var i = 0; i < campos.length; i++) {
    var campo = document.createElement("input")
    campo.setAttribute("type", "hidden")
    campo.setAttribute("name", campos[i])
    campo.setAttribute("value", d[campos[i]] || "")
    document.getElementById("ocultos").appendChild(campo)
  }
}

// ----------------------------------------------------------------
// EQUIPO: al abrir la pagina
// ----------------------------------------------------------------

if (errorCarga(d) == "") {
  ofertas = calcularOfertas(d)
  document.getElementById("resumen").innerHTML = resumenCarga(d)
  document.getElementById("volver").setAttribute("href", "precio.html" + window.location.search)
  tablaOfertas()
  tablaElegir()
  ponerOcultos()
  ponerPerfil("equilibrado")
} else {
  document.getElementById("contenido").style.display = "none"
  document.getElementById("sinDatos").style.display = "block"
}
