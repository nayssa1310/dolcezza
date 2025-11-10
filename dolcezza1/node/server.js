import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import multer from "multer";
import path from "path";
import fs from "fs";
import db from "./db.js"; // tu conexión a MySQL

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Crear carpeta uploads si no existe ---
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// --- Configuración multer ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png") {
      return cb(new Error("Solo se permiten imágenes JPG, JPEG o PNG"));
    }
    cb(null, true);
  },
});

// --- Servir imágenes ---
app.use("/uploads", express.static(uploadDir));

// --- Endpoints ---

// Obtener productos
app.get("/productos", (req, res) => {
  db.query("SELECT * FROM productos", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Agregar producto con imagen
app.post("/productos", upload.single("imagen"), (req, res) => {
  try {
    const { nombre, descripcion, precio, imagen_url } = req.body;
    // URL completa de la imagen si se subió
    const imagen = req.file
      ? `http://localhost:3001/uploads/${req.file.filename}`
      : imagen_url;

    if (!nombre || !precio) {
      return res.status(400).json({ mensaje: "Faltan campos obligatorios" });
    }

    db.query(
      "INSERT INTO productos (nombre, descripcion, precio, imagen) VALUES (?, ?, ?, ?)",
      [nombre, descripcion, precio, imagen],
      (err, results) => {
        if (err) {
          console.error("Error al guardar producto en BD:", err);
          return res.status(500).json({ error: err.message });
        }
        // Devuelve el producto con URL completa
        res.json({ id: results.insertId, nombre, descripcion, precio, imagen });
      }
    );
  } catch (error) {
    console.error("Error en endpoint /productos:", error);
    res.status(500).json({ error: error.message });
  }
});


// Registrar cliente
app.post("/clientes", (req, res) => {
  const { nombre, email, telefono, direccion } = req.body;
  if (!nombre || !email) return res.status(400).json({ mensaje: "Falta nombre o email" });

  db.query(
    "INSERT INTO clientes (nombre, email, telefono, direccion) VALUES (?, ?, ?, ?)",
    [nombre, email, telefono || null, direccion || null],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json({ id: results.insertId, nombre, email, telefono, direccion });
    }
  );
});

// Registrar venta
app.post("/ventas", (req, res) => {
  const { producto_id, cantidad, total } = req.body;
  db.query(
    "SELECT nombre, precio FROM productos WHERE id = ?",
    [producto_id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      if (results.length === 0) return res.status(404).json({ mensaje: "Producto no encontrado" });

      const nombre_producto = results[0].nombre;
      const precio_unitario = results[0].precio;

      db.query(
        "INSERT INTO ventas (producto_id, nombre_producto, cantidad, total, precio_unitario, fecha) VALUES (?, ?, ?, ?, ?, NOW())",
        [producto_id, nombre_producto, cantidad, total, precio_unitario],
        (err2, results2) => {
          if (err2) return res.status(500).json(err2);
          res.json({
            id: results2.insertId,
            producto_id,
            nombre_producto,
            cantidad,
            total,
            precio_unitario,
          });
        }
      );
    }
  );
});

// Obtener todas las ventas
app.get("/ventas", (req, res) => {
  db.query("SELECT * FROM ventas ORDER BY fecha DESC", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Checkout: guardar boleta y ventas_master + venta_items
app.post("/checkout", (req, res) => {
  const { cliente_id, metodo_pago, total, items } = req.body;
  if (!cliente_id || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ mensaje: "Datos incompletos" });
  }

  const itemsJson = JSON.stringify(items);

  db.query(
    "INSERT INTO boletas (cliente_id, metodo_pago, total, items) VALUES (?, ?, ?, ?)",
    [cliente_id, metodo_pago || null, total, itemsJson],
    (err, results) => {
      if (err) {
        console.error("Error insert boleta", err);
        return res.status(500).json(err);
      }

      const boletaId = results.insertId;

      // Insertar venta_master
      db.query(
        "INSERT INTO ventas_master (cliente_id, metodo_pago, total, fecha) VALUES (?, ?, ?, NOW())",
        [cliente_id, metodo_pago || null, total],
        (err2, resultVenta) => {
          if (err2) return res.status(500).json(err2);
          const ventaId = resultVenta.insertId;

          // Insertar items de venta
          const itemsValues = items.map(it => [ventaId, it.producto_id, it.cantidad, it.precio_unitario]);
          db.query(
            "INSERT INTO venta_items (venta_id, producto_id, cantidad, precio_unitario) VALUES ?",
            [itemsValues],
            (err3) => {
              if (err3) return res.status(500).json(err3);
              res.json({ venta_id: ventaId, items });
            }
          );
        }
      );
    }
  );
});

app.listen(3001, () => {
  console.log("Servidor backend corriendo en http://localhost:3001");
});
