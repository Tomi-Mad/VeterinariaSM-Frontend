/**
 * Video embebido de presentación de la clínica (HTML5 <video>).
 * El archivo está en public/video/presentacion.mp4; para usar tu propio video, reemplaza ese archivo.
 */
export default function VideoPresentacion() {
  return (
    <section className="my-4 text-center" aria-labelledby="titulo-video">
      <h2 id="titulo-video" className="h5">Conoce nuestros servicios</h2>
      <video
        controls
        preload="metadata"
        poster="/video/poster.jpg"
        className="w-100 rounded shadow-sm"
        style={{ maxWidth: '720px' }}
        aria-label="Video de presentación de Veterinaria San Marcos"
      >
        <source src="/video/presentacion.mp4" type="video/mp4" />
        Tu navegador no puede reproducir este video.
      </video>
    </section>
  );
}
