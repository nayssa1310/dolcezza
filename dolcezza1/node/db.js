import mysql from "mysql2";

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "dolcezza",
});

connection.connect((err) => {
    if (err) {
        console.error("Error de conexión a la BD:", err);
        return;
    }
    console.log("Conectado a la base de datos MySQL");
});

export default connection;

