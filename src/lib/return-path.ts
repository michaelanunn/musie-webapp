const KEY = "musie:return-to";

/** Remembers a shared post opened before signing in, so signing in leads back to it. */
export const rememberReturnPath = (pathname: string) => { if (pathname.startsWith("/post/")) sessionStorage.setItem(KEY, pathname); };
export const returnPath = () => sessionStorage.getItem(KEY) ?? "/";
export const forgetReturnPath = () => sessionStorage.removeItem(KEY);
