"""Verificar el espacio de red antes de cada control aislado, sin sondas externas."""
import errno
import socket

if [name for _, name in socket.if_nameindex()] != ["lo"]:
    raise SystemExit("Se detectó una interfaz distinta de loopback")

# connect UDP solo consulta la ruta, sin enviar paquetes.
for family, addr in [(socket.AF_INET, "192.0.2.1"), (socket.AF_INET6, "2001:db8::1")]:
    try:
        with socket.socket(family, socket.SOCK_DGRAM) as probe:
            probe.connect((addr, 443))
    except OSError as error:
        if error.errno not in (errno.ENETUNREACH, errno.EAFNOSUPPORT, errno.EADDRNOTAVAIL):
            raise
    else:
        raise SystemExit("Ruta externa disponible")

with socket.socket() as server:
    server.bind(("127.0.0.1", 0))
    server.listen()
    with socket.create_connection(("localhost", server.getsockname()[1]), timeout=2):
        server.accept()[0].close()
print("Solo lo · sin ruta IPv4/IPv6 · TCP localhost correcto")
