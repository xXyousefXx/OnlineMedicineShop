// models/Product.js
class Product {
    constructor() {
        this.products = [
            {id: 1, name: "Paracetamol 500mg", description: "Pain relief and fever reducer", price: 5.99, stock: 100, category: "Pain Relief", image: "/images/products/paracetamol.jpg"},
            {id: 2, name: "Ibuprofen 400mg", description: "Anti-inflammatory pain relief", price: 7.99, stock: 75, category: "Pain Relief", image: "/images/products/ibuprofen.jpg"},
            {id: 3, name: "Cough Syrup", description: "Relieves cough and cold symptoms", price: 12.99, stock: 50, category: "Cold & Flu", image: "/images/products/cough-syrup.jpg"},
            {id: 4, name: "Vitamin C 1000mg", description: "Immune system support", price: 15.99, stock: 120, category: "Vitamins", image: "/images/products/vitamin-c.jpg"},
            {id: 5, name: "Bandages Pack", description: "Sterile adhesive bandages", price: 8.99, stock: 200, category: "First Aid", image: "/images/products/bandages.jpg"},
            {id: 6, name: "Amoxicillin 500mg", description: "Antibiotic for infections", price: 18.99, stock: 60, category: "Antibiotics", image: "/images/products/amoxicillin.jpg"}
        ];
        this.nextId = 7;
    }

    // Get all products
    getAll() {
        return this.products;
    }

    // Get product by ID
    findById(id) {
        return this.products.find(p => p.id === parseInt(id));
    }

    // Search and filter products
    search(query = '', category = '') {
        return this.products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(query.toLowerCase()) || 
                                 p.description.toLowerCase().includes(query.toLowerCase());
            const matchesCategory = !category || p.category === category;
            return matchesSearch && matchesCategory;
        });
    }

    // Create new product
    create(productData) {
        const newProduct = {
            id: this.nextId++,
            name: productData.name,
            description: productData.description,
            price: parseFloat(productData.price),
            stock: parseInt(productData.stock),
            category: productData.category,
            image: productData.image || "/images/products/default.jpg"
        };
        this.products.push(newProduct);
        return newProduct;
    }

    // Update product stock
    updateStock(id, quantity) {
        const product = this.findById(id);
        if (product) {
            product.stock -= quantity;
            return true;
        }
        return false;
    }

    // Delete product
    delete(id) {
        const index = this.products.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            this.products.splice(index, 1);
            return true;
        }
        return false;
    }
}

module.exports = new Product();
