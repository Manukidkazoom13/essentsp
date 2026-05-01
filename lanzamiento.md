# Lanzamiento Essent España

## Contacto

El formulario de contacto está conectado a FormSubmit:

- Destino: essent.chat@gmail.com
- Endpoint: https://formsubmit.co/ajax/essent.chat@gmail.com
- Protección básica: campo honeypot oculto y captcha desactivado

Importante: en el primer envío real, FormSubmit puede mandar un email de activación a `essent.chat@gmail.com`. Hay que abrir ese correo y confirmar el formulario una vez.

## Pagos

La web muestra el QR de PayPal y genera ticket local. Para verificación automática de pagos hace falta conectar una API real:

- PayPal Checkout API o Stripe Checkout
- Webhook de confirmación de pago
- Base de datos para guardar pedidos verificados

## Usuarios

El registro actual funciona en el navegador con `localStorage`, suficiente para prototipo estático. Para producción real:

- Firebase Auth, Supabase Auth o backend propio
- Contraseñas gestionadas por el proveedor de autenticación
- Base de datos de usuarios y pedidos

## Prueba mínima antes de publicar

1. Crear cuenta con Gmail.
2. Añadir un servicio al carrito.
3. Continuar al pago.
4. Ver QR de PayPal.
5. Generar ticket y comprobar descarga.
6. Enviar formulario de contacto y confirmar FormSubmit si lo solicita.
7. Probar la web en móvil y ordenador.
