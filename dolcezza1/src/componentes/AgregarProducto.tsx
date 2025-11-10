import React, { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import { Form, Button, Card } from "react-bootstrap";
import type { ProductoType } from "../types";
import '../index.css'

interface AgregarProductoProps {
  onProductoAgregado: (producto: ProductoType) => void;
}

const API_POST_URL = "http://localhost:3001/productos";

const AgregarProducto: React.FC<AgregarProductoProps> = ({ onProductoAgregado }) => {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState<number>(0);
  const [descripcion, setDescripcion] = useState("");
  const [imagenURL, setImagenURL] = useState("");
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const imagenFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImagenFile(file);

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!nombre.trim()) {
      alert("El nombre es obligatorio");
      return;
    }
    if (isNaN(precio) || precio <= 0) {
      alert("El precio debe ser mayor que cero");
      return;
    }

    setCargando(true);
    try {
      let response: Response;

      if (imagenFile) {
        const fd = new FormData();
        fd.append("nombre", nombre);
        fd.append("precio", String(precio));
        fd.append("descripcion", descripcion);
        fd.append("imagen", imagenFile);
        response = await fetch(API_POST_URL, { method: "POST", body: fd });
      } else {
        response = await fetch(API_POST_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre,
            precio,
            descripcion,
            imagen_url: imagenURL || null,
          }),
        });
      }

      if (!response.ok) {
        let mensajeError = `HTTP ${response.status}`;
        try {
          const data = await response.json();
          mensajeError = data.mensaje || mensajeError;
        } catch {}
        throw new Error(mensajeError);
      }

      // Producto guardado
      const productoGuardado: ProductoType = await response.json();
      onProductoAgregado(productoGuardado);

      // Limpiar campos
      setNombre("");
      setPrecio(0);
      setDescripcion("");
      setImagenURL("");
      setImagenFile(null);
      setPreview(null);
      if (imagenFileInputRef.current) {
        imagenFileInputRef.current.value = "";
      }

      alert("Producto guardado correctamente");
    } catch (err: any) {
      console.error("Error al guardar producto:", err);
      alert(`No se pudo guardar el producto: ${err.message || err}`);
    } finally {
      setCargando(false);
    }
  };

  return (
    <Card className="mx-auto mt-4 p-4 shadow-sm" style={{ maxWidth: 700, borderRadius: 12 }}>
      <Card.Title className="text-center mb-3" style={{ color: "#E26D8A", fontWeight: "bold" }}>
        Agregar producto
      </Card.Title>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-2">
          <Form.Label>Nombre</Form.Label>
          <Form.Control value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Precio</Form.Label>
          <Form.Control
            type="number"
            step="0.01"
            value={precio}
            onChange={(e) => setPrecio(Number(e.target.value))}
            required
          />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Descripción</Form.Label>
          <Form.Control value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Imagen (URL)</Form.Label>
          <Form.Control value={imagenURL} onChange={(e) => setImagenURL(e.target.value)} placeholder="https://..." />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>O subir imagen</Form.Label>
          <Form.Control
            ref={imagenFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </Form.Group>

        {preview && (
          <div className="text-center mb-3">
            <img src={preview} alt="Preview" style={{ width: 200, marginTop: 10 }} />
          </div>
        )}

        <Button
          type="submit"
          className="w-100"
          disabled={cargando}
          style={{ backgroundColor: "#E26D8A", border: "none", color: "#fff", fontWeight: "bold" }}
        >
          {cargando ? "Guardando..." : "Guardar producto"}
        </Button>
      </Form>
    </Card>
  );
};

export default AgregarProducto;
