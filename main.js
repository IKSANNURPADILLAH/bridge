const fs = require('fs')
const path = require('path')
const net = require('net')

try {
    require('dotenv').config()
} catch (e) {
    const envPath = path.resolve(__dirname, '.env')
    if (fs.existsSync(envPath)) {
        const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
        for (const line of lines) {
            const trimmed = line.trim()
            if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
                const [k, ...v] = trimmed.split('=')
                if (!process.env[k.trim()]) {
                    process.env[k.trim()] = v.join('=').trim()
                }
            }
        }
    }
}

process.on('uncaughtException', (err) => {
    console.error('[CRITICAL ERROR]', err.message)
})

const remotehost = process.env.REMOTE_HOST
const remoteport = process.env.REMOTE_PORT
const localhost = process.env.LOCAL_HOST || '0.0.0.0'
const localport = process.env.LOCAL_PORT || 443

if (!localhost || !localport || !remotehost || !remoteport) {
    console.error('Error: Periksa variabel REMOTE_HOST, REMOTE_PORT, LOCAL_HOST, LOCAL_PORT di .env!')
    process.exit(1)
}

let activeConnections = 0

const server = net.createServer((localsocket) => {
    activeConnections++
    const clientAddr = `${localsocket.remoteAddress}:${localsocket.remotePort}`
    console.log(`[+ KONEKSI] Miner terhubung: ${clientAddr} | Total aktif: ${activeConnections}`)

    localsocket.setNoDelay(true)
  
    const remotesocket = net.connect(remoteport, remotehost, () => {
        remotesocket.setNoDelay(true)
    })

    localsocket.pipe(remotesocket)
    remotesocket.pipe(localsocket)

    let closed = false
    const cleanup = (reason) => {
        if (closed) return
        closed = true
        activeConnections = Math.max(0, activeConnections - 1)
        console.log(`[- PUTUS] ${clientAddr} | Alasan: ${reason} | Sisa aktif: ${activeConnections}`)
        localsocket.destroy()
        remotesocket.destroy()
    }

    localsocket.on('error', (err) => cleanup(`Miner socket error (${err.message})`))
    remotesocket.on('error', (err) => {
        console.error(`[! POOL ERROR] Gagal komunikasi dengan pool untuk miner ${clientAddr}: ${err.message}`)
        cleanup(`Pool error (${err.message})`)
    })

    localsocket.on('close', () => cleanup('Miner menutup koneksi'))
    remotesocket.on('close', () => cleanup('Pool memutus koneksi'))
})

server.on('error', (err) => {
    console.error('[SERVER ERROR]', err.message)
})

server.listen(localport, localhost, () => {
    console.log('===========================================================')
    console.log('        STRATUM BRIDGE (ULTRA-LOW LATENCY EDITION)         ')
    console.log('===========================================================')
    console.log(`[*] Local Bridge : ${localhost}:${localport}`)
    console.log(`[*] Remote Pool : ${remotehost}:${remoteport}`)
    console.log('===========================================================')
})
