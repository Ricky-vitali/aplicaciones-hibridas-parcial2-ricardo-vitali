require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Activity = require('./models/Activity');
const Reservation = require('./models/Reservation');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();

  await Reservation.deleteMany({});
  await Activity.deleteMany({});
  await User.deleteMany({});

  console.log('Cleared existing data');

  const admin = await User.create({
    name: 'Admin ReservApp',
    email: 'admin@reservapp.com',
    password: 'admin123',
    role: 'admin',
  });

  const user = await User.create({
    name: 'Juan Perez',
    email: 'juan@example.com',
    password: 'user123',
    role: 'user',
  });

  console.log('Users created');

  const activities = await Activity.create([
    {
      title: 'Senderismo en la Montaña',
      description: 'Recorrido guiado por senderos de montaña con vistas panorámicas. Incluye guía experto y merienda al aire libre.',
      category: 'Aventura',
      date: new Date('2026-08-15T09:00:00'),
      location: 'Parque Nacional, Bariloche',
      capacity: 20,
      price: 2500,
      imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Taller de Fotografía Urbana',
      description: 'Aprende técnicas de fotografía callejera y composición urbana con un fotógrafo profesional.',
      category: 'Arte y Cultura',
      date: new Date('2026-07-20T14:00:00'),
      location: 'Centro Cultural Recoleta, Buenos Aires',
      capacity: 15,
      price: 1800,
      imageUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Tour Gastronómico por el Mercado',
      description: 'Degustación de productos regionales y platos típicos en los mejores puestos del mercado local.',
      category: 'Gastronomía',
      date: new Date('2026-07-25T11:00:00'),
      location: 'Mercado Central, Mendoza',
      capacity: 25,
      price: 3200,
      imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Kayak en el Río',
      description: 'Experiencia de kayak para principiantes y nivel intermedio. Incluye equipo completo e instructor certificado.',
      category: 'Aventura',
      date: new Date('2026-08-05T08:30:00'),
      location: 'Río Iguazú, Misiones',
      capacity: 12,
      price: 4000,
      imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Clase de Tango',
      description: 'Clase grupal de tango argentino para todos los niveles. Sin pareja necesaria. Instructor profesional.',
      category: 'Danza',
      date: new Date('2026-07-18T19:00:00'),
      location: 'Milonga El Beso, Buenos Aires',
      capacity: 30,
      price: 1200,
      imageUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Observación de Estrellas',
      description: 'Noche de astronomía con telescopios profesionales y guía astrólogo. Incluye cena campestre.',
      category: 'Ciencia',
      date: new Date('2026-08-22T21:00:00'),
      location: 'Observatorio, San Juan',
      capacity: 18,
      price: 2800,
      imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Surf para Principiantes',
      description: 'Clases de surf para quienes nunca lo practicaron. Incluye tabla, traje y 2 horas de instrucción.',
      category: 'Deportes',
      date: new Date('2026-08-10T08:00:00'),
      location: 'Playa Las Canteras, Mar del Plata',
      capacity: 10,
      price: 3500,
      imageUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=600',
      createdBy: admin._id,
    },
    {
      title: 'Visita Guiada por Bodegas',
      description: 'Recorrido por tres bodegas premium con degustación de vinos seleccionados y maridaje.',
      category: 'Gastronomía',
      date: new Date('2026-07-30T10:00:00'),
      location: 'Valle de Uco, Mendoza',
      capacity: 20,
      price: 5500,
      imageUrl: 'https://images.unsplash.com/photo-1474722883778-792e7990302f?w=600',
      createdBy: admin._id,
    },
  ]);

  console.log(`Created ${activities.length} activities`);
  console.log('\n--- Seed completed successfully ---');
  console.log('\nTest credentials:');
  console.log('  Admin -> email: admin@reservapp.com | password: admin123');
  console.log('  User  -> email: juan@example.com   | password: user123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  mongoose.disconnect();
  process.exit(1);
});
