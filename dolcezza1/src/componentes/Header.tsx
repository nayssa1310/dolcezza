import React from "react";
import { Navbar, Nav, NavDropdown, Container } from "react-bootstrap";

interface Usuario {
nombres: string;
[key: string]: any; 
}

const Header: React.FC = () => {
const usuarioData = localStorage.getItem("usuario");
const usuario: Usuario | null = usuarioData ? JSON.parse(usuarioData) : null;

const cerrarSesion = (): void => {
    localStorage.removeItem("usuario");
    window.location.reload();
};

return (
    <Navbar bg="light" expand="lg" className="shadow-sm">
    <Container>
        <Navbar.Brand href="/">
        <img
            src="/DolcezzaLogo.png"
            alt="Dolcezza"
            width="50"
            className="me-2"
        />
        Dolcezza Fresh Cooking
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
        <Nav className="ms-auto">
            <Nav.Link href="/">Inicio</Nav.Link>
            <Nav.Link href="/Categorias/General.html">General</Nav.Link>
            <Nav.Link href="/Contacto.html">Contacto</Nav.Link>

            {usuario ? (
            <NavDropdown
                title={usuario.nombres.split(" ")[0]}
                id="usuario-dropdown"
            >
                <NavDropdown.Item onClick={cerrarSesion}>
                Cerrar Sesión
                </NavDropdown.Item>
            </NavDropdown>
            ) : (
            <Nav.Link href="/login">Iniciar Sesión</Nav.Link>
            )}
        </Nav>
        </Navbar.Collapse>
    </Container>
    </Navbar>
);
};

export default Header;
