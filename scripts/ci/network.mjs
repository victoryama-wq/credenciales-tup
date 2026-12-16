import { strict as assert } from 'node:assert';
import { createSocket } from 'node:dgram';
import { once } from 'node:events';
import { networkInterfaces } from 'node:os';
import { createConnection, createServer } from 'node:net';

assert.deepEqual(Object.keys(networkInterfaces()), ['lo'], 'Se requiere solo loopback');

// UDP connect consulta la ruta sin enviar ningún datagrama.
async function noRoute(type, address) {
  const socket = createSocket(type);
  try {
    socket.connect(443, address);
    await once(socket, 'connect');
    assert.fail('Ruta externa disponible');
  } catch (error) {
    if (!['ENETUNREACH', 'EAFNOSUPPORT', 'EADDRNOTAVAIL'].includes(error.code)) throw error;
  } finally {
    socket.close();
  }
}

await noRoute('udp4', '192.0.2.1');
await noRoute('udp6', '2001:db8::1');
const server = createServer((socket) => socket.end()).listen(0, '127.0.0.1');
await once(server, 'listening');
const client = createConnection({ host: 'localhost', family: 4, port: server.address().port });
await once(client, 'connect');
client.destroy();
server.close();
console.log('Solo lo · sin ruta IPv4/IPv6 · TCP localhost correcto');
