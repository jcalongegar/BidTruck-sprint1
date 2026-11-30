// =================================================================
// precio.js - Pagina 2: estimacion del precio
// Autor: Jorge Calonge
// =================================================================

function filaPrecio(texto, importe) {
  var signo = ""
  if (importe < 0) {
    signo = "&minus;"
    importe = -importe
  }
  return "<TR><TD>" + texto + "</TD><TD class='cifra'>" + signo + euros(importe) + "</TD></TR>"
}

function mostrarPrecio(d) {
  var p = calcularPrecio(d)
  var v = vehiculos[d.vehiculo]
  document.getElementById("resumen").innerHTML = resumenCarga(d)
  document.getElementById("central").innerHTML = euros(p.central)
  document.getElementById("rango").innerHTML = "rango justo: " + euros(p.minimo) + " &ndash; " +
    euros(p.maximo) + " &middot; " + decimal(p.central / numero(d.km), 2) + " &euro;/km"
  dibujarBarra("barra", p, [{valor: p.central, letra: "&nbsp;"}])

  // El desglose: el ultimo ajuste se calcula restando para que la suma cuadre al redondear
  var base = Math.round(p.base)
  var tipo = Math.round(p.ajusteTipo)
  var ocupacion = Math.round(p.central) - base - tipo
  document.getElementById("desglose").innerHTML = "<TABLE class='deca'>" +
    filaPrecio("Distancia: " + numero(d.km) + " km &times; " + decimal(v.tarifa, 2) + " &euro;/km (" + v.nombre + ")", base) +
    filaPrecio("Ajuste por ocupaci&oacute;n del veh&iacute;culo (" + Math.round(p.ocupacion * 100) + " %)", ocupacion) +
    filaPrecio("Recargo por tipo de carga (" + tipos[d.tipo].nombre + ")", tipo) +
    filaPrecio("<B>Precio justo estimado</B>", p.central) + "</TABLE>"

  document.getElementById("modificar").setAttribute("href", "publicar.html" + window.location.search)
  document.getElementById("siguiente").setAttribute("href", "ofertas.html" + window.location.search)
}

var d = leerDatos()
if (errorCarga(d) == "") {
  mostrarPrecio(d)
} else {
  document.getElementById("contenido").style.display = "none"
  document.getElementById("sinDatos").style.display = "block"
}
