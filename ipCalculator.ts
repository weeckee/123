export function isIpValid(ip: string): boolean {
  const regex = /^(\d{1,3}\.){3}\d{1,3}$/
  if (!regex.test(ip)) return false

  const octets = ip.split('.').map(Number)
  return octets.every(octet => octet >= 0 && octet <= 255)
}

export function ipToLong(ip: string): number {
  return ip.split('.').reduce((acc, octet, i) => acc + (parseInt(octet) << (24 - i * 8)), 0)
}

export function longToIp(num: number): string {
  return [
    (num >>> 24) & 0xFF,
    (num >>> 16) & 0xFF,
    (num >>> 8) & 0xFF,
    num & 0xFF
  ].join('.')
}

export function getNetworkAddress(ip: string, mask: string): string {
  const ipLong = ipToLong(ip)
  const maskLong = ipToLong(mask)
  return longToIp(ipLong & maskLong)
}

export function getAddressesCount(mask: string): number {
  const maskLong = ipToLong(mask)
  const hostBits = 32 - (maskLong.toString(2).match(/1/g)?.length || 0)
  return Math.pow(2, hostBits)
}

export function getBroadcastAddress(ip: string, mask: string): string {
  const ipLong = ipToLong(ip)
  const maskLong = ipToLong(mask)
  return longToIp((ipLong & maskLong) | ~maskLong >>> 0)
}