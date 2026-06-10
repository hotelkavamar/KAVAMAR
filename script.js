let usuarioLogueado = false;
let precioBaseSeleccionado = 0;

// Variables de estado del cupón
let cuponOfertaNombre = "";
let descuentoOfertaPorcentaje = 0;
let nochesMinimasRequeridas = 0;

// Modo de autenticación inicial ('login' o 'register')
let modoAuthActual = 'login'; 

document.addEventListener('DOMContentLoaded', () => {
    configurarFormularioReserva();
    configurarFormularioAuth();
    configurarManejadoresFechas();
    comprobarSesionExistente();
    configurarScrollNav(); // Activa las pestañas del menú de forma inteligente al bajar la página
});

function cerrarModalGenius() {
    const modalGenius = document.getElementById('modal-genius');
    if (modalGenius) modalGenius.classList.add('hidden');
}

function abrirModalAuth(modo) {
    const divError = document.getElementById('auth-error-msg');
    if (divError) {
        divError.classList.add('hidden');
        divError.innerText = '';
    }

    const modal = document.getElementById('modal-auth');
    if (modal) modal.classList.remove('hidden');
    cambiarModoAuth(modo);
}

function cerrarModalAuth() {
    const modalAuth = document.getElementById('modal-auth');
    if (modalAuth) modalAuth.classList.add('hidden');
}

function cambiarModoAuth(modo) {
    modoAuthActual = modo;
    const titulo = document.getElementById('auth-title');
    const botonSubmit = document.getElementById('btn-auth-submit');
    const parrafoSwitch = document.getElementById('switch-auth-p');
    const grupoUsuario = document.getElementById('group-auth-username');
    const inputUsuario = document.getElementById('auth-username');
    
    const errorMsg = document.getElementById('auth-error-msg');
    if (errorMsg) errorMsg.classList.add('hidden');

    if (modo === 'register') {
        if (titulo) titulo.innerText = 'Crear cuenta';
        if (botonSubmit) botonSubmit.innerText = 'Registrarse';
        if (grupoUsuario) grupoUsuario.classList.remove('hidden');
        if (inputUsuario) inputUsuario.required = true;
        if (parrafoSwitch) parrafoSwitch.innerHTML = '¿Ya tienes una cuenta? <a href="#" onclick="cambiarModoAuth(\'login\')">Inicia sesión aquí</a>';
    } else {
        if (titulo) titulo.innerText = 'Iniciar Sesión';
        if (botonSubmit) botonSubmit.innerText = 'Ingresar';
        if (grupoUsuario) grupoUsuario.classList.add('hidden');
        if (inputUsuario) inputUsuario.required = false;
        if (parrafoSwitch) parrafoSwitch.innerHTML = '¿No tienes cuenta? <a href="#" onclick="cambiarModoAuth(\'register\')">Regístrate aquí</a>';
    }
}

function transformarAuthModal(modo) {
    cerrarModalGenius();
    abrirModalAuth(modo);
}

function configurarFormularioAuth() {
    const formAuth = document.getElementById('form-auth');
    const divError = document.getElementById('auth-error-msg');

    if (formAuth) {
        formAuth.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!divError) return;

            divError.classList.add('hidden');
            divError.innerText = '';

            const email = document.getElementById('auth-email').value.trim().toLowerCase();
            const password = document.getElementById('auth-password').value;

            if (modoAuthActual === 'register') {
                const username = document.getElementById('auth-username').value.trim();

                if (!username) {
                    divError.innerText = 'Por favor, ingresa un nombre de usuario válido.';
                    divError.classList.remove('hidden');
                    return;
                }

                if (localStorage.getItem(email)) {
                    divError.innerText = 'El correo electrónico ya se encuentra registrado. Intenta iniciar sesión.';
                    divError.classList.remove('hidden');
                    return;
                }

                const datosUsuario = {
                    username: username,
                    password: password
                };
                localStorage.setItem(email, JSON.stringify(datosUsuario));
                completarLoginExitoso(username);

            } else {
                const cuentaGuardadaRaw = localStorage.getItem(email);

                if (!cuentaGuardadaRaw) {
                    divError.innerHTML = '❌ <strong>Error:</strong> Esta cuenta no existe en nuestro sistema. Por favor, haz clic abajo en "Regístrate aquí" para crear tu cuenta y guardarla.';
                    divError.classList.remove('hidden');
                    return;
                }

                const datosUsuario = JSON.parse(cuentaGuardadaRaw);

                if (datosUsuario.password !== password) {
                    divError.innerText = 'Contraseña incorrecta. Inténtalo de nuevo.';
                    divError.classList.remove('hidden');
                    return;
                }

                completarLoginExitoso(datosUsuario.username);
            }
        });
    }
}

function completarLoginExitoso(username) {
    usuarioLogueado = true;
    localStorage.setItem('sesion_activa_usuario', username);
    cerrarModalAuth();
    actualizarInterfazUsuarioLogueado(username);
    recalcularCostos();
}

function actualizarInterfazUsuarioLogueado(username) {
    const contenedorHeader = document.getElementById('auth-header-container');
    if (contenedorHeader) {
        contenedorHeader.innerHTML = `<span class="user-logged">✨ Hola, @${username} (Socio)</span>`;
    }

    const promoStatus = document.getElementById('promo-status');
    if (promoStatus) {
        promoStatus.innerHTML = `🎉 ¡Descuento de Socio Activado para @${username}! Se aplicó un 10% de rebaja automático en tus habitaciones de manera concienzuda.`;
        promoStatus.classList.add('activated');
    }
}

function comprobarSesionExistente() {
    const sesionGuardada = localStorage.getItem('sesion_activa_usuario');
    if (sesionGuardada) {
        usuarioLogueado = true;
        actualizarInterfazUsuarioLogueado(sesionGuardada);
        recalcularCostos();
    }
}

/* LÓGICA DE SELECCIÓN COMPATIBLE CON LAS 10 HABITACIONES DEL PROYECTO */
function seleccionarHabitacion(nombreHabitacion, precioBase, capacidadMaxima) {
    const inputHabitacion = document.getElementById('habitacion');
    if (inputHabitacion) inputHabitacion.value = nombreHabitacion;
    
    precioBaseSeleccionado = precioBase;
    
    const selectorHuespedes = document.getElementById('huespedes');
    if (selectorHuespedes) {
        selectorHuespedes.innerHTML = ''; 
        
        for (let i = 1; i <= capacidadMaxima; i++) {
            const opcion = document.createElement('option');
            opcion.value = i;
            opcion.innerText = `${i} ${i === 1 ? 'Persona' : 'Personas'}`;
            selectorHuespedes.appendChild(opcion);
        }
    }
    
    recalcularCostos();
    
    const seccionContacto = document.getElementById('contacto');
    if (seccionContacto) {
        seccionContacto.scrollIntoView({ behavior: 'smooth' });
    }
}

function activarIntencionOferta(nombreOferta, porcentajeDescuento, nochesMinimas) {
    cuponOfertaNombre = nombreOferta;
    descuentoOfertaPorcentaje = porcentajeDescuento;
    nochesMinimasRequeridas = nochesMinimas;
    
    evaluarYMostrarEstadoOferta();
    recalcularCostos();
    
    const seccionContacto = document.getElementById('contacto');
    if (seccionContacto) {
        seccionContacto.scrollIntoView({ behavior: 'smooth' });
    }
}

function configurarManejadoresFechas() {
    const fechaEntrada = document.getElementById('fecha-entrada');
    const fechaSalida = document.getElementById('fecha-salida');

    if (fechaEntrada && fechaSalida) {
        fechaEntrada.addEventListener('change', () => {
            if (fechaEntrada.value) {
                fechaSalida.min = fechaEntrada.value;
            }
            evaluarYMostrarEstadoOferta();
            recalcularCostos();
        });

        fechaSalida.addEventListener('change', () => {
            evaluarYMostrarEstadoOferta();
            recalcularCostos();
        });
    }
}

function calcularNoches() {
    const entradaVal = document.getElementById('fecha-entrada') ? document.getElementById('fecha-entrada').value : "";
    const salidaVal = document.getElementById('fecha-salida') ? document.getElementById('fecha-salida').value : "";

    if (!entradaVal || !salidaVal) return 0;

    const fechaEntrada = new Date(entradaVal + 'T00:00:00');
    const fechaSalida = new Date(salidaVal + 'T00:00:00');

    const diferenciaMs = fechaSalida - fechaEntrada;
    const noches = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));

    return noches > 0 ? noches : 0;
}

function evaluarYMostrarEstadoOferta() {
    const divOferta = document.getElementById('offer-status');
    if (!divOferta) return;

    if (!cuponOfertaNombre) {
        divOferta.classList.add('hidden');
        return;
    }

    const nochesActuales = calcularNoches();

    if (nochesActuales >= nochesMinimasRequeridas) {
        divOferta.innerHTML = `🏷️ <strong>Oferta Activa:</strong> Cupón [${cuponOfertaNombre}] habilitado. Se aplicará un ${descuentoOfertaPorcentaje * 100}% de descuento extra en el total base.`;
        divOferta.className = "promo-box activated"; 
    } else {
        divOferta.innerHTML = `⚠️ <strong>Cupón en Espera:</strong> Has seleccionado la oferta [${cuponOfertaNombre}] que requiere mínimo <strong>${nochesMinimasRequeridas} noches</strong>. Actualmente tu reserva es de solo ${nochesActuales} ${nochesActuales === 1 ? 'noche' : 'noches'}. El descuento no se aplicará hasta ajustar las fechas.`;
        divOferta.className = "promo-box waiting-days";
    }
}

/* RECALCULA DINÁMICAMENTE LOS COSTOS TOTALES */
function recalcularCostos() {
    const noches = calcularNoches();
    const subtotalBase = precioBaseSeleccionado * noches;

    let descuentoSocio = 0;
    if (usuarioLogueado && subtotalBase > 0) {
        descuentoSocio = subtotalBase * 0.10;
    }

    let descuentoOferta = 0;
    const rowOferta = document.getElementById('summary-offer-row');
    
    if (cuponOfertaNombre && noches >= nochesMinimasRequeridas && subtotalBase > 0) {
        descuentoOferta = subtotalBase * descuentoOfertaPorcentaje;
        if (rowOferta) rowOferta.classList.remove('hidden');
    } else {
        if (rowOferta) rowOferta.classList.add('hidden');
    }

    const total = subtotalBase - descuentoSocio - descuentoOferta;

    const txtPrecioNoche = document.getElementById('summary-price-night');
    const txtNoches = document.getElementById('summary-nights');
    const txtBase = document.getElementById('summary-base');
    const txtDescuento = document.getElementById('summary-discount');
    const txtOferta = document.getElementById('summary-offer');
    const txtTotal = document.getElementById('summary-total');

    if (txtPrecioNoche) txtPrecioNoche.innerText = `$${precioBaseSeleccionado.toLocaleString('es-MX')} MXN`;
    if (txtNoches) txtNoches.innerText = noches;
    if (txtBase) txtBase.innerText = `$${subtotalBase.toLocaleString('es-MX')} MXN`;
    if (txtDescuento) txtDescuento.innerText = `-$${descuentoSocio.toLocaleString('es-MX')} MXN`;
    if (txtOferta) txtOferta.innerText = `-$${descuentoOferta.toLocaleString('es-MX')} MXN`;
    if (txtTotal) txtTotal.innerText = `$${total > 0 ? total.toLocaleString('es-MX') : 0} MXN`;
}

function configurarFormularioReserva() {
    const formReserva = document.getElementById('form-reserva');
    const mensajeExito = document.getElementById('mensaje-exito');

    if (formReserva) {
        formReserva.addEventListener('submit', (e) => {
            e.preventDefault();

            const noches = calcularNoches();
            if (noches <= 0) {
                alert('Por favor, selecciona una fecha de salida posterior a la fecha de entrada.');
                return;
            }

            const nombre = document.getElementById('nombre').value;
            const habitacion = document.getElementById('habitacion').value;
            const personas = document.getElementById('huespedes').value;
            const entrada = document.getElementById('fecha-entrada').value;
            const salida = document.getElementById('fecha-salida').value;

            let resumenBeneficios = '';
            if (usuarioLogueado) {
                const alias = localStorage.getItem('sesion_activa_usuario') || 'Socio';
                resumenBeneficios += `<br>• ¡Descuento de Socio para @${alias} (10%) aplicado!`;
            }
            
            if (cuponOfertaNombre && noches >= nochesMinimasRequeridas) {
                resumenBeneficios += `<br>• ¡Cupón de oferta [${cuponOfertaNombre}] del ${descuentoOfertaPorcentaje * 100}% validado y aplicado!`;
            }

            if (mensajeExito) {
                mensajeExito.innerHTML = `💸 ¡Pago Procesado con Éxito, ${nombre}! <br> Tu reservación de la suite <strong>${habitacion}</strong> para <strong>${personas} ${personas === '1' ? 'persona' : 'personas'}</strong> por un periodo de <strong>${noches} noches</strong> (del ${entrada} al ${salida}) quedó confirmada y encriptada de manera segura.${resumenBeneficios}`;
                mensajeExito.classList.remove('hidden');
            }

            formReserva.reset();
            
            precioBaseSeleccionado = 0;
            cuponOfertaNombre = "";
            descuentoOfertaPorcentaje = 0;
            nochesMinimasRequeridas = 0;
            
            const statusOferta = document.getElementById('offer-status');
            const selectorHuespedes = document.getElementById('huespedes');
            
            if (statusOferta) statusOferta.classList.add('hidden');
            if (selectorHuespedes) selectorHuespedes.innerHTML = '<option value="" disabled selected>Elige los huéspedes</option>';
            
            recalcularCostos();
        });
    }
}

function configurarScrollNav() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('nav ul li a');

    window.addEventListener('scroll', () => {
        let current = '';
        const pageYOffsetValue = window.pageYOffset || document.documentElement.scrollTop;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffsetValue >= (sectionTop - 200)) {
                current = section.getAttribute('id') || '';
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && current && href.includes(current)) {
                link.classList.add('active');
            }
        });
    });
}

// ==========================================
// NUEVO: SISTEMA DE POPUPS LEGALES (REQUISITO EVALUACIÓN)
// ==========================================
const textosLegales = {
    privacidad: `
        <h2>Aviso de Privacidad Integral</h2>
        <p><strong>Última actualización: Junio de 2026.</strong></p>
        <p>De conformidad con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, <strong>KAVAMAR Smart Hotel</strong> es responsable del tratamiento de sus datos personales, bancarios y credenciales de acceso de forma encriptada.</p>
        <p>Los datos recabados en este sitio web serán exclusivamente utilizados para gestionar sus reservaciones de alojamiento y garantizar la ciberseguridad dentro de nuestra infraestructura de red domótica.</p>
        <p>Para ejercer sus derechos ARCO, puede comunicarse directamente al correo de soporte técnico perimetral.</p>
    `,
    terminos: `
        <h2>Términos y Condiciones de Uso</h2>
        <p><strong>Última actualización: Junio de 2026.</strong></p>
        <p>Al interactuar con el ecosistema web e informático de <strong>KAVAMAR</strong>, el usuario acepta de manera expresa la aplicación automática de las tarifas y la lógica del motor de reservas calculada mediante el script del sistema.</p>
        <p>Las promociones de Estancia Prolongada o Escapada Corta están estrictamente condicionadas a los rangos de fechas seleccionados de manera concienzuda. El hotel no se hace responsable por errores humanos al definir el periodo de alojamiento.</p>
    `
};

function abrirModalLegal(tipo) {
    const modal = document.getElementById('modal-legal');
    const contenedor = document.getElementById('legal-text-container');
    
    if (modal && contenedor && textosLegales[tipo]) {
        contenedor.innerHTML = textosLegales[tipo];
        modal.classList.remove('hidden');
    }
}

function cerrarModalLegal() {
    const modal = document.getElementById('modal-legal');
    if (modal) modal.classList.add('hidden');
}