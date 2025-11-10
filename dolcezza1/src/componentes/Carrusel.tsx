import React from "react";
import { Carousel } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const Carrusel: React.FC = () => {
return (
    <Carousel fade interval={3000}>
    <Carousel.Item>
        <img
        className="d-block w-100 rounded"
        src="/src/img/Carrusel/img1.jpg"
        alt="Imagen 1"
        style={{ height: "60vh", objectFit: "cover" }}
        />
    </Carousel.Item>
    <Carousel.Item>
        <img
        className="d-block w-100 rounded"
        src="/src/img/Carrusel/img2.jpg"
        alt="Imagen 2"
        style={{ height: "60vh", objectFit: "cover" }}
        />
    </Carousel.Item>
    <Carousel.Item>
        <img
        className="d-block w-100 rounded"
        src="/src/img/Carrusel/img3.jpg"
        alt="Imagen 3"
        style={{ height: "60vh", objectFit: "cover" }}
        />
    </Carousel.Item>
    </Carousel>
);
};

export default Carrusel;
