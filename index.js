const inputCLP = document.querySelector("#inputCLP");
const monedaSelect = document.querySelector("#monedaSelect");
const convertButton = document.querySelector("#convertButton");
const resultado = document.querySelector("#result");
const ctx = document.getElementById("myChart");

let grafico = null;

convertButton.addEventListener("click", async () => {
  await conversion();

  const arregloValoresHistoricos = [];
  await consultaValoresHistoricos(monedaSelect.value, arregloValoresHistoricos);
  creaGrafico(arregloValoresHistoricos);
});

async function consultaValoresHistoricos(monedaSel, arregloValoresHistoricos) {
    const hoy = new Date();

    for (
        let diasRetrocedidos = 1;
        arregloValoresHistoricos.length < 10;
    diasRetrocedidos++
  ) {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() - diasRetrocedidos);

    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio = fecha.getFullYear();

    try {
      const res = await fetch(
        `https://mindicador.cl/api/${monedaSel}/${dia}-${mes}-${anio}`
      );
      const data = await res.json();

      if (data.serie && data.serie.length > 0) {
        arregloValoresHistoricos.unshift(data.serie[0].valor);
      }
    } catch (e) {
      alert("Error al obtener los datos de la API: " + e.message);
      return null;
    }
        console.log(arregloValoresHistoricos)
  }

  return arregloValoresHistoricos;
}

function creaGrafico(arregloValoresHistoricos) {
  if (grafico) {
    grafico.destroy();
  }

  grafico = new Chart(ctx, {
    type: "line",
    data: {
      labels: arregloValoresHistoricos.map((_, index) => `Dia ${index + 1}`),
      datasets: [
        {
          label: "Ultimos 10 valores",
          data: arregloValoresHistoricos,
          borderWidth: 1,
        },
      ],
    },
    options: {
      scales: {
        y: {
          beginAtZero: false,
        },
      },
    },
  });
}

async function conversion() {
  const cantidadCLP = parseFloat(inputCLP.value);
  const monedaSeleccionada = monedaSelect.value;
  const valorMonSelect = await obtenerValorMonedaSeleccionada(monedaSeleccionada);

  resultado.innerHTML = cantidadCLP / valorMonSelect;
}

async function obtenerValorMonedaSeleccionada(monedaSel) {
  let data = null;

  try {
    const res = await fetch("https://mindicador.cl/api/");
    data = await res.json();
  } catch (e) {
    alert("Error al obtener los datos de la API: " + e.message);
    return null;
  }

  return data[monedaSel].valor;
}
