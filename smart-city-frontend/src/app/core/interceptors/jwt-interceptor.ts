import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';

const PUBLIC_URLS = ['/api/auth/login', '/api/auth/register'];

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  // Skip auth header for public endpoints
  const isPublic = PUBLIC_URLS.some(url => req.url.includes(url));
  if (isPublic) {
    return next(req);
  }

  // Read token directly from localStorage — no service injection needed
  const token = localStorage.getItem('sc_token');

  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    return next(cloned);
  }

  return next(req);
};