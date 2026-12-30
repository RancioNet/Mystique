function InAPP(versionCliente) {
    var Download = document.getElementById('appActualizacion');

    var versionNecesaria = '29/12/26';
    if(versionCliente == '' || versionCliente == null) {
        location.reload();
    } else {
        // Verificar si el elemento existe y si la versión del cliente es correcta
        if (versionCliente === versionNecesaria) {
        console.log('Versión correcta');
        } else {
        console.error('Versión incorrecta');
        // Evitar el scroll
        document.body.style.overflow = 'hidden';
        // Mostrar el div de actualización
        Download.style.display = 'flex';
        }
    }
}

// Dentro de la app: le pasa la URL del APK a Kodular
document.addEventListener('click', function (e) {
    var enlace = e.target.closest('#appActualizacion a');
    if (enlace && window.AppInventor) {
        e.preventDefault();
        window.AppInventor.setWebViewString(enlace.href);
    }
});