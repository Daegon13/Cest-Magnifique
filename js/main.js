/*
  Lógica mínima + fixes mobile:
  - Toggle del menú móvil accesible + bloqueo de scroll en body cuando está abierto.
  - Cierre del menú al elegir un enlace o presionar ESC.
  - Deep link a WhatsApp desde botones "Reservar" de cada servicio.
  - Formulario que arma un mensaje y redirige a WhatsApp con texto prellenado.
  - Fallback automático para imágenes faltantes: si un <img> falla, se reemplaza por un SVG inline (data URI) para evitar que se vea el ALT como texto.
*/

(function(){
  // === Toggle de navegación móvil ===
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const body = document.body;
  function setMenu(open){
    if(!siteNav || !navToggle) return;
    siteNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    body.classList.toggle('no-scroll', open);
  }
  if (navToggle && siteNav){
    navToggle.addEventListener('click', ()=> setMenu(!siteNav.classList.contains('open')));
    // Cierra al hacer click en un enlace
    siteNav.addEventListener('click', (e)=>{
      if(e.target.closest('a')) setMenu(false);
    });
    // Cierra con ESC
    window.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape') setMenu(false);
    });
  }

  // === Botones "Reservar" por servicio → WhatsApp con mensaje prellenado ===
  const reservarBtns = document.querySelectorAll('.reservar');
  const PHONE = '573147772353'; // Número del salón en formato internacional sin "+"
  reservarBtns.forEach(btn => {
    btn.addEventListener('click', ()=>{
      const servicio = btn.getAttribute('data-servicio') || 'Servicio';
      const msg = encodeURIComponent(`Hola Cest magnifique, quiero reservar: ${servicio}. ¿Tienen disponibilidad?`);
      const url = `https://wa.me/${PHONE}?text=${msg}`;
      window.open(url, '_blank', 'noopener');
    });
  });

  // === Formulario de reserva → compone mensaje y redirige a WhatsApp ===
  const form = document.getElementById('form-turno');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const nombre = document.getElementById('nombre').value.trim();
      const servicio = document.getElementById('servicio').value;
      const fecha = document.getElementById('fecha').value; // formato AAAA-MM-DD o vacío
      const mensajeLibre = document.getElementById('mensaje').value.trim();

      // Construcción del mensaje con campos opcionales
      let texto = `Hola Cest magnifique, soy ${nombre}. Quiero reservar: ${servicio}`;
      if (fecha) texto += `, para la fecha: ${fecha}`;
      if (mensajeLibre) texto += `. Detalles: ${mensajeLibre}`;
      texto += '. Gracias!';

      const wa = `https://wa.me/${PHONE}?text=${encodeURIComponent(texto)}`;
      window.open(wa, '_blank', 'noopener');
    });
  }

  // === Fallback de imágenes para evitar ALT visible cuando falta el asset ===
  function svgPlaceholder(w=600,h=400,text='Cest magnifique'){ 
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='%23151515'/>
          <stop offset='100%' stop-color='%230B0B0B'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(%23g)'/>
      <text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle'
        fill='%23C9A227' font-family='Inter,Arial,sans-serif' font-size='24'>${text}</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  document.querySelectorAll('img').forEach(img =>{
    img.addEventListener('error', ()=>{
      const w = parseInt(img.getAttribute('width')) || 600;
      const h = parseInt(img.getAttribute('height')) || 400;
      img.src = svgPlaceholder(w,h,'Cest magnifique');
    }, { once: true });
  });
})();
