// =================================================================
// publicar.js - Pagina 1: publicar la carga
// Autor: Jorge Calonge
// =================================================================

// Distancia en linea recta entre dos ciudades (formula del haversine) x 1,25
function distancia(a, b) {
  var rad = Math.PI / 180
  var dLat = (b.lat - a.lat) * rad / 2
  var dLon = (b.lon - a.lon) * rad / 2
  var h = Math.pow(Math.sin(dLat), 2) +
          Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin(dLon), 2)
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 1.25)
}

// Al cambiar origen o destino: escribe los km
function ponerKm() {
  var f = document.carga
  var origen = f.origen.value
  var destino = f.destino.value
  f.km.value = ""
  if (origen != "" && origen == destino) {
    mostrarError("El origen y el destino no pueden ser la misma ciudad.")
    return
  }
  mostrarError("")
  if (origen != "" && destino != "") {
    f.km.value = distancia(ciudades[origen], ciudades[destino])
  }
}

// Al cambiar el tipo de carga: pone el vehiculo que necesita
function cambiarTipo() {
  var f = document.carga
  var necesario = tipos[f.tipo.value].vehiculo
  if (necesario != "") f.vehiculo.value = necesario
  else if (f.vehiculo.value == "cisterna") f.vehiculo.value = "lona"
  cambiarVehiculo()
}

// Al cambiar el vehiculo: ensena lo que cabe
function cambiarVehiculo() {
  var f = document.carga
  var v = vehiculos[f.vehiculo.value]
  var texto = "Admite hasta " + decimal(v.maxPeso, 1) + " t"
  if (v.maxPales > 0) {
    texto = texto + " y " + v.maxPales + " pal&eacute;s."
    if (f.pales.value == "0") f.pales.value = "1"
  } else {
    texto = texto + ". No lleva pal&eacute;s."
    f.pales.value = "0"
  }
  document.getElementById("capacidad").innerHTML = texto
  mostrarError("")
}

function mostrarError(texto) {
  var caja = document.getElementById("error")
  caja.innerHTML = texto
  if (texto == "") caja.style.display = "none"
  else caja.style.display = "block"
}

// Al enviar: si hay un error no deja pasar a la pagina siguiente
function validar() {
  var f = document.carga
  var error = errorCarga({origen: f.origen.value, destino: f.destino.value, km: f.km.value,
    tipo: f.tipo.value, vehiculo: f.vehiculo.value, pales: f.pales.value, peso: f.peso.value,
    recogida: f.recogida.value, entrega: f.entrega.value})
  mostrarError(error)
  return error == ""
}

// Si se vuelve con "Modificar la carga", recupera lo que se habia escrito
var d = leerDatos()
if (errorCarga(d) == "") {
  var campos = ["origen", "destino", "km", "tipo", "vehiculo", "pales", "peso",
                "recogida", "entrega", "observaciones"]
  for (var i = 0; i < campos.length; i++) {
    if (d[campos[i]]) document.carga[campos[i]].value = d[campos[i]]
  }
}
cambiarVehiculo()
