export function writePreferenceCookie(name: string, value: string) {
    document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
}
