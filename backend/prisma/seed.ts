import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
    console.log('🌱 Seeding database...');

    // Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin123@gmail.com' },
        update: { password: adminPassword, role: 'ADMIN' },
        create: {
            email: 'admin123@gmail.com',
            password: adminPassword,
            name: 'Administrator',
            phone: '081200000001',
            role: 'ADMIN'
        }
    });
    console.log('✅ Admin created:', admin.email);

    // Create Technician User
    const techPassword = await bcrypt.hash('teknisi123', 12);
    const technician = await prisma.user.upsert({
        where: { email: 'teknisi123@gmail.com' },
        update: { password: techPassword, role: 'TECHNICIAN' },
        create: {
            email: 'teknisi123@gmail.com',
            password: techPassword,
            name: 'Ahmad Teknisi',
            phone: '081200000002',
            role: 'TECHNICIAN',
            address: 'Jl. Teknisi No. 1, Jakarta'
        }
    });
    console.log('✅ Technician created:', technician.email);

    // Create Service Categories
    const categories = [
        { name: 'Service AC', description: 'Perbaikan dan perawatan AC semua merk', icon: 'ac' },
        { name: 'Service Kulkas', description: 'Perbaikan kulkas dan freezer', icon: 'refrigerator' },
        { name: 'Service Mesin Cuci', description: 'Perbaikan mesin cuci dan pengering', icon: 'washing' },
        { name: 'Service TV', description: 'Perbaikan TV LED, LCD, dan Smart TV', icon: 'tv' },
        { name: 'Service Laptop/PC', description: 'Perbaikan laptop dan komputer', icon: 'laptop' },
        { name: 'Service HP/Smartphone', description: 'Perbaikan layar, baterai, dan komponen HP', icon: 'phone' },
        { name: 'Instalasi Listrik', description: 'Pemasangan dan perbaikan instalasi listrik', icon: 'electrical' },
        { name: 'Pipa & Ledeng', description: 'Perbaikan pipa bocor dan instalasi air', icon: 'plumbing' },
        { name: 'Service Furniture', description: 'Perbaikan furniture dan lemari', icon: 'furniture' },
        { name: 'Lainnya', description: 'Jasa service lainnya', icon: 'other' }
    ];

    for (const cat of categories) {
        await prisma.serviceCategory.upsert({
            where: { name: cat.name },
            update: {},
            create: cat
        });
    }
    console.log('✅ Categories created:', categories.length);

    console.log('');
    console.log('🎉 Seeding completed!');
    console.log('');
    console.log('📌 Login Credentials:');
    console.log('   Admin:    admin123@gmail.com / admin123');
    console.log('   Teknisi:  teknisi123@gmail.com / teknisi123');
    console.log('   User:     Register atau Login dengan Google');
}

seed()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
