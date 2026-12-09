const nodemailer = require('nodemailer');
const env = require('../config/env');

async function sendNewAppointmentNotification(appointment) {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.notifyEmail) {
    console.log('[Mail] SMTP no configurado. Nuevo turno registrado:', {
      paciente: appointment.guestName,
      fecha: appointment.date,
      modalidad: appointment.modality,
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  const dateStr = new Date(appointment.date).toLocaleString('es-AR', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  await transporter.sendMail({
    from: env.smtp.from,
    to: env.smtp.notifyEmail,
    subject: `Nuevo turno solicitado: ${appointment.guestName} (${appointment.modality})`,
    html: `
      <h2>Nuevo turno desde la web</h2>
      <p><strong>Paciente:</strong> ${appointment.guestName}</p>
      <p><strong>Teléfono / WhatsApp:</strong> ${appointment.guestPhone}</p>
      <p><strong>Email:</strong> ${appointment.guestEmail || 'No informado'}</p>
      <p><strong>Modalidad:</strong> ${appointment.modality}</p>
      <p><strong>Fecha y hora:</strong> ${dateStr}</p>
      <p><strong>Motivo breve:</strong> ${appointment.reason || 'Sin especificar'}</p>
    `,
  });
}

module.exports = { sendNewAppointmentNotification };
