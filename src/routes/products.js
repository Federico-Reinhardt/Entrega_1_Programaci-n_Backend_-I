import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';
import path from 'path';

const router = Router();
const productManager = new ProductManager(path.join(process.cwd(), 'src/data/products.json'));

// GET /api/products - Obtener todos los productos
router.get('/', (req, res) => {
  try {
    const products = productManager.getProducts();
    res.json({
      status: 'success',
      data: products
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/products/:pid - Obtener producto por ID
router.get('/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    const product = productManager.getProductById(pid);
    
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Producto no encontrado'
      });
    }

    res.json({
      status: 'success',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// POST /api/products - Agregar nuevo producto
router.post('/', (req, res) => {
  try {
    const productData = req.body;
    const newProduct = productManager.addProduct(productData);
    
    res.status(201).json({
      status: 'success',
      message: 'Producto creado exitosamente',
      data: newProduct
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// PUT /api/products/:pid - Actualizar producto
router.put('/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    const updateData = req.body;
    
    const updatedProduct = productManager.updateProduct(pid, updateData);
    
    res.json({
      status: 'success',
      message: 'Producto actualizado exitosamente',
      data: updatedProduct
    });
  } catch (error) {
    const statusCode = error.message === 'Producto no encontrado' ? 404 : 400;
    res.status(statusCode).json({
      status: 'error',
      message: error.message
    });
  }
});

// DELETE /api/products/:pid - Eliminar producto
router.delete('/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    const deletedProduct = productManager.deleteProduct(pid);
    
    res.json({
      status: 'success',
      message: 'Producto eliminado exitosamente',
      data: deletedProduct
    });
  } catch (error) {
    const statusCode = error.message === 'Producto no encontrado' ? 404 : 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;