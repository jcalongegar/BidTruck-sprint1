// =================================================================
// contrato.js - Pagina 4: contrato y DeCA del transportista elegido
// Autor: Patricio Benavides
// =================================================================

function poner(id, html) {
  document.getElementById(id).innerHTML = html
}

// Dibuja un QR decorativo: una tabla de 21 x 21 celdas (ejemplo 12 del curso)
function crearQR(id, semilla) {
  var tabla = document.createElement("TABLE")
  tabla.setAttribute("cellspacing", "0")
  document.getElementById(id).appendChild(tabla)
  for (var i = 0; i < 21; i++) {
    var fila = document.createElement("TR")
    tabla.appendChild(fila)
    for (var j = 0; j < 21; j++) {
      var celda = document.createElement("TD")
      var negro = false
      // a, b = posicion dentro de los cuadrados de las esquinas
      var a = i
      var b = j
      if (i > 12) a = i - 14
      if (j > 12) b = j - 14
      var esquina = (i < 8 && j < 8) || (i < 8 && j > 12) || (i > 12 && j < 8)
      if (esquina) {
        if (a >= 0 && a <= 6 && b >= 0 && b <= 6) {
          if (a == 0 || a == 6 || b == 0 || b == 6) negro = true
          if (a >= 2 && a <= 4 && b >= 2 && b <= 4) negro = true
        }
      } else {
        // relleno que depende del documento
        var x = Math.sin(semilla + i * 21 + j) * 10000
        negro = x - Math.floor(x) > 0.5
      }
      if (negro) celda.style.backgroundColor = "#0e1525"
      fila.appendChild(celda)
    }
  }
}

function mostrarContrato(d, o) {
  var t = o.datos
  var semilla = numero(d.km) * 7 + o.precio * 3 + t.total
  var codigo = "2026-" + (1000 + semilla - Math.floor(semilla / 9000) * 9000)
  var ruta = ciudades[d.origen].nombre + " &rarr; " + ciudades[d.destino].nombre + " (" + numero(d.km) + " km)"
  var mercancia = tipos[d.tipo].nombre + " &middot; "
  if (numero(d.pales) > 0) mercancia = mercancia + numero(d.pales) + " pal&eacute;s &middot; "
  mercancia = mercancia + decimal(numero(d.peso), 1) + " t"

  poner("adjudicado", "Carga adjudicada a " + t.nombre)
  poner("cPartes", "Tu empresa, S.L. (cargador) y " + t.nombre + " (transportista)")
  poner("cObjeto", "Mercanc&iacute;a: " + mercancia + ", " + ruta)
  poner("cPlazo", "Recogida el " + fecha(d.recogida) + " y entrega el " + fecha(d.entrega))
  poner("cPrecio", euros(o.precio))
  poner("cComision", euros(o.precio * 0.02))

  poner("dNumero", "DeCA n.&ordm; " + codigo)
  poner("dTransportista", "<B>" + t.nombre + "</B><BR><SMALL>" + t.perfil + " &middot; puntualidad " +
    t.puntualidad + " %</SMALL>")
  poner("dRuta", ruta)
  poner("dMercancia", mercancia)
  poner("dVehiculo", vehiculos[d.vehiculo].nombre)
  poner("dFechas", fecha(d.recogida) + " / " + fecha(d.entrega))
  // texto escrito por el usuario: createTextNode, para que no se interprete como HTML
  document.getElementById("dObservaciones").appendChild(document.createTextNode(d.observaciones || "-"))
  crearQR("qr", semilla)

  document.getElementById("volver").setAttribute("href", "ofertas.html" + window.location.search)
}

var d = leerDatos()
var encontrada = false
if (errorCarga(d) == "") {
  var ofertas = calcularOfertas(d)
  for (var i = 0; i < ofertas.length; i++) {
    if (ofertas[i].datos.codigo == d.oferta) {
      encontrada = true
      mostrarContrato(d, ofertas[i])
    }
  }
}
if (!encontrada) {
  document.getElementById("contenido").style.display = "none"
  document.getElementById("sinDatos").style.display = "block"
}
