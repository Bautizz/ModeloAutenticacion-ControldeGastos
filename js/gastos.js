(function () {
  const STORAGE_KEY = "sgg_gastos_v1";
  const SESSION_KEY = "sgg_sesion";

  let gastos = [];
  let idParaEliminar = null;

  function leerGastos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function guardarGastos(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  function formatearMoneda(valor) {
    const numero = Number(valor) || 0;
    return "$ " + numero.toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function escaparTexto(texto) {
    const div = document.createElement("div");
    div.textContent = texto == null ? "" : String(texto);
    return div.innerHTML;
  }

  function fechaHoyISO() {
    return new Date().toISOString().split("T")[0];
  }

  function mostrarUsuario() {
    const userDisplay = document.getElementById("user-display");
    if (!userDisplay) return;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const sesion = raw ? JSON.parse(raw) : null;
      userDisplay.textContent = sesion && sesion.email ? "Usuario: " + sesion.email : "Usuario: Invitado";
    } catch (_) {
      userDisplay.textContent = "Usuario: Invitado";
    }
  }

  function resetearFormulario() {
    const form = document.getElementById("gasto-form");
    const idInput = document.getElementById("gasto-id");
    const fechaInput = document.getElementById("fecha");
    const categoriaInput = document.getElementById("categoria");
    const formTitle = document.getElementById("form-title");
    const btnSave = document.getElementById("btn-save");
    const btnCancel = document.getElementById("btn-cancel");
    const formError = document.getElementById("form-error");

    if (form) form.reset();
    if (idInput) idInput.value = "";
    if (fechaInput) fechaInput.value = fechaHoyISO();
    if (categoriaInput) categoriaInput.value = "";
    if (formTitle) formTitle.textContent = "Registrar Nuevo Gasto";
    if (btnSave) btnSave.textContent = "Guardar Gasto";
    if (btnCancel) btnCancel.classList.add("hidden");
    if (formError) formError.textContent = "";
  }

  function renderizarTabla() {
    const tbody = document.getElementById("gastos-tbody");
    const totalAmount = document.getElementById("total-amount");
    const activeCount = document.getElementById("active-count");

    const activos = gastos.filter(function (g) {
      return g && g.activo !== false;
    });

    const total = activos.reduce(function (acc, g) {
      return acc + (Number(g.monto) || 0);
    }, 0);

    if (totalAmount) totalAmount.textContent = formatearMoneda(total);
    if (activeCount) activeCount.textContent = activos.length + " registro(s) activo(s)";
    if (!tbody) return;

    if (activos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No hay gastos registrados todavía.</td></tr>';
      return;
    }

    tbody.innerHTML = activos
      .map(function (g) {
        return (
          "<tr>" +
            "<td>" + escaparTexto(g.fecha) + "</td>" +
            "<td>" + escaparTexto(g.categoria) + "</td>" +
            "<td>" + escaparTexto(g.descripcion) + "</td>" +
            "<td>" + formatearMoneda(g.monto) + "</td>" +
            "<td>" +
              '<button type="button" class="btn-action btn-edit" data-id="' + escaparTexto(g.id) + '">Editar</button> ' +
              '<button type="button" class="btn-action btn-delete" data-id="' + escaparTexto(g.id) + '">Eliminar</button>' +
            "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function guardarGasto(e) {
    if (e) e.preventDefault();

    const idInput = document.getElementById("gasto-id");
    const montoInput = document.getElementById("monto");
    const fechaInput = document.getElementById("fecha");
    const categoriaInput = document.getElementById("categoria");
    const descripcionInput = document.getElementById("descripcion");
    const formError = document.getElementById("form-error");

    const editId = idInput ? (idInput.value || "").trim() : "";
    const monto = montoInput ? parseFloat(montoInput.value) : NaN;
    const fecha = fechaInput ? (fechaInput.value || "").trim() : "";
    const categoria = categoriaInput ? (categoriaInput.value || "").trim() : "";
    const descripcion = descripcionInput ? (descripcionInput.value || "").trim() : "";

    if (isNaN(monto) || monto <= 0 || !fecha || !categoria || !descripcion) {
      if (formError) {
        formError.textContent = "Completá monto válido mayor a 0, fecha, categoría y descripción.";
      }
      return;
    }

    if (editId) {
      gastos = gastos.map(function (g) {
        if (g.id === editId) {
          return Object.assign({}, g, {
            monto: monto,
            fecha: fecha,
            categoria: categoria,
            descripcion: descripcion
          });
        }
        return g;
      });
    } else {
      gastos.push({
        id: String(Date.now()),
        monto: monto,
        fecha: fecha,
        categoria: categoria,
        descripcion: descripcion,
        activo: true
      });
    }

    guardarGastos(gastos);
    resetearFormulario();
    renderizarTabla();
  }

  document.addEventListener("DOMContentLoaded", function () {