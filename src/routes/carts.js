import { Router } from 'express';
import CartManager from '../managers/CartManager.js';
import ProductManager from '../managers/ProductManager.js';
import path from 'path';

const router = Router();
const cartManager = new CartManager(path.join(process.cwd(), 'src/data/carts.json'));
const productManager = new ProductManager(path.join(process.cwd(), 'src/data/products.json'));

// POST /api/carts - Crear nuevo carrito
router.post('/', (req, res) => {
  try {
    const newCart = cartManager.createCart();
    
    res.status(201).json({
      status: 'success',
      message: 'Carrito creado exitosamente',
      data: newCart
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/carts/:cid - Obtener productos de un carrito
router.get('/:cid', (req, res) => {
  try {
    const { cid } = req.params;
    const cartProducts = cartManager.getCartProducts(cid);
    
    res.json({
      status: 'success',
      data: cartProducts
    });
  } catch (error) {
    const statusCode = error.message === 'Carrito no encontrado' ? 404 : 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message
    });
  }
});

// POST /api/carts/:cid/product/:pid - Agregar producto al carrito
router.post('/:cid/product/:pid', (req, res) => {
  try {
    const { cid, pid } = req.params;
    
    // Verificar que el producto existe antes de agregarlo al carrito
    const product = productManager.getProductById(pid);
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Producto no encontrado'
      });
    }

    const updatedCart = cartManager.addProductToCart(cid, pid);
    
    res.json({
      status: 'success',
      message: 'Producto agregado al carrito exitosamente',
      data: updatedCart
    });
  } catch (error) {
    const statusCode = error.message === 'Carrito no encontrado' ? 404 : 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;