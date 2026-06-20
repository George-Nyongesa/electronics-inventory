const pool = require('./pool');

const seedDatabase = async () => {
    try {
        await pool.query('DROP TABLE IF EXISTS items CASCADE');
        await pool.query('DROP TABLE IF EXISTS categories CASCADE');

        // Create categories table
        await pool.query(`
            CREATE TABLE categories (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE,
                description TEXT
            )
        `);

        // Create items table with created_at
        await pool.query(`
            CREATE TABLE items (
                id SERIAL PRIMARY KEY,
                name VARCHAR(200) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 0,
                category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Insert categories
        const categories = [
            ['Televisions', 'LED, OLED, and Smart TVs'],
            ['Audio', 'Speakers, Headphones, and Soundbars'],
            ['Computers', 'Laptops, Desktops, and Monitors'],
            ['Smartphones', 'Mobile phones and accessories'],
            ['Gaming', 'Consoles and gaming accessories'],
            ['Microcontrollers', 'MCUs and development boards'],
            ['Semiconductors', 'Diodes, Transistors, and ICs'],
            ['Passive Components', 'Resistors, Capacitors, and Inductors']
        ];

        for (const [name, description] of categories) {
            await pool.query(
                'INSERT INTO categories (name, description) VALUES ($1, $2)',
                [name, description]
            );
        }

        // Get category IDs
        const catResult = await pool.query('SELECT id, name FROM categories');
        const categoryMap = {};
        catResult.rows.forEach(row => {
            categoryMap[row.name] = row.id;
        });

        // Insert consumer products
        const consumerItems = [
            ['Samsung QLED 65" 4K Smart TV', 'Quantum Dot display with HDR10+ and Dolby Atmos', 1299.99, 8, categoryMap['Televisions']],
            ['LG OLED 55" Gallery Edition', 'Self-lit OLED pixels with AI processing', 1599.99, 5, categoryMap['Televisions']],
            ['Sony X90L 75" Full Array LED', 'Cognitive Processor XR with full array local dimming', 1999.99, 3, categoryMap['Televisions']],
            ['Sonos Arc Soundbar', 'Premium soundbar with Dolby Atmos and voice control', 899.99, 12, categoryMap['Audio']],
            ['Bose QuietComfort 45 Headphones', 'Wireless noise-cancelling headphones', 329.99, 20, categoryMap['Audio']],
            ['Sony WH-1000XM5 Headphones', 'Industry-leading noise cancellation', 399.99, 15, categoryMap['Audio']],
            ['MacBook Pro 16" M3 Max', 'Apple M3 Max chip with 36GB memory', 3499.99, 6, categoryMap['Computers']],
            ['Dell XPS 15 Laptop', 'Intel Core i9-13900H with RTX 4070', 2499.99, 4, categoryMap['Computers']],
            ['iPhone 15 Pro Max', 'Titanium design with A17 Pro chip', 1199.99, 25, categoryMap['Smartphones']],
            ['Samsung Galaxy S24 Ultra', 'Galaxy AI with 200MP camera', 1299.99, 18, categoryMap['Smartphones']],
            ['PlayStation 5 Slim', 'Next-gen gaming with Ultra HD Blu-ray', 499.99, 15, categoryMap['Gaming']],
            ['Xbox Series X', 'Most powerful Xbox with 12 Teraflops GPU', 499.99, 12, categoryMap['Gaming']]
        ];

        // Insert electronic components
        const componentItems = [
            ['ATMEGA328P-PU 8-bit Microcontroller', '8-bit MCU with 32KB flash', 6.50, 500, categoryMap['Microcontrollers']],
            ['STM32F103C8T6 ARM Cortex-M3', '32-bit MCU with 64KB flash', 8.75, 350, categoryMap['Microcontrollers']],
            ['ESP32-WROOM-32 WiFi Module', 'Dual-core MCU with WiFi and Bluetooth', 12.99, 200, categoryMap['Microcontrollers']],
            ['NE555P Precision Timer IC', 'Popular 555 timer IC for timing', 0.45, 1000, categoryMap['Semiconductors']],
            ['1N4148 Small Signal Diode', 'High-speed switching diode', 0.08, 2000, categoryMap['Semiconductors']],
            ['2N3904 NPN Transistor', 'General purpose NPN transistor', 0.12, 1500, categoryMap['Semiconductors']],
            ['10k Ohm Resistor 1/4W 5%', 'Carbon film resistor, through-hole', 0.02, 5000, categoryMap['Passive Components']],
            ['100uF 25V Electrolytic Capacitor', 'Aluminum electrolytic capacitor', 0.35, 1200, categoryMap['Passive Components']]
        ];

        const allItems = [...consumerItems, ...componentItems];
        for (const [name, description, price, quantity, categoryId] of allItems) {
            await pool.query(
                'INSERT INTO items (name, description, price, quantity, category_id) VALUES ($1, $2, $3, $4, $5)',
                [name, description, price, quantity, categoryId]
            );
        }

        console.log('✅ Database seeded successfully!');
        console.log(`📊 Categories: ${categories.length}`);
        console.log(`📦 Consumer Products: ${consumerItems.length}`);
        console.log(`🔌 Electronic Components: ${componentItems.length}`);
        console.log(`📦 Total Items: ${allItems.length}`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();