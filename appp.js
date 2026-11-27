
const { createApp } = Vue;

createApp({

    data() {
        return {
            nuevo: {
                nombre: "",
                telefono: ""
            },

            alumnos: [],
            buscar: "",
            mensaje: "",
            alumnoQR: null,
            scanner: null
        };
    },

    computed: {

        alumnosFiltrados() {
            return this.alumnos.filter(alumno =>
                alumno.nombre.toLowerCase().includes(
                    this.buscar.toLowerCase()
                ) ||
                alumno.telefono.includes(this.buscar)
            );
        }

    },

    methods: {

        agregarAlumno() {

            if (
                this.nuevo.nombre.trim() === "" ||
                this.nuevo.telefono.trim() === ""
            ) {
                alert("Escribe el nombre y el teléfono del alumno");
                return;
            }

            this.alumnos.push({
                id: Date.now(),
                nombre: this.nuevo.nombre.trim(),
                telefono: this.nuevo.telefono.trim(),
                atendido: false
            });

            this.nuevo.nombre = "";
            this.nuevo.telefono = "";

            alert("Alumno agregado correctamente");
        },

        generarQR(alumno) {

            this.alumnoQR = alumno;

            this.$nextTick(() => {

                const contenedor = document.getElementById("codigoQR");

                contenedor.innerHTML = "";

                const datos = JSON.stringify({
                    nombre: alumno.nombre,
                    telefono: alumno.telefono
                });

                new QRCode(contenedor, {
                    text: datos,
                    width: 200,
                    height: 200,
                    correctLevel: QRCode.CorrectLevel.H
                });

            });
        },

        cerrarQR() {
            this.alumnoQR = null;
        },

        marcarAtendido(alumno) {
            alumno.atendido = true;
            alert("Alumno atendido correctamente");
        },

        iniciarScanner() {

            if (this.scanner) return;

            this.scanner = new Html5Qrcode("reader");

            this.scanner.start(
                { facingMode: "environment" },
                { fps: 10, qrbox: 250 },

                (texto) => {

                    try {

                        const datos = JSON.parse(texto);

                        const alumno = this.alumnos.find(a =>
                            a.nombre === datos.nombre &&
                            a.telefono === datos.telefono
                        );

                        if (alumno) {

                            alumno.atendido = true;

                            this.mensaje =
                                "Alumno: " + datos.nombre +
                                " | Teléfono: " + datos.telefono +
                                " | Atendido correctamente";

                        } else {

                            this.mensaje = "Alumno no encontrado";

                        }

                    } catch (error) {
                        this.mensaje = "Código QR no válido";
                    }

                    this.detenerScanner();
                }

            ).catch(error => {

                this.mensaje = "No se pudo activar la cámara";
                this.scanner = null;
                console.error(error);

            });
        },

        detenerScanner() {

            if (this.scanner) {

                const lector = this.scanner;

                lector.stop()
                    .then(() => {
                        lector.clear();
                        this.scanner = null;
                    })
                    .catch(error => {
                        console.error(error);
                        this.scanner = null;
                    });
            }
        }

    }

}).mount("#app");
