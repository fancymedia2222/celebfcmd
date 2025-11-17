import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'
import { getRequestContext } from '@cloudflare/next-on-pages'

export async function middleware(request: NextRequest) {

    let pathname = request.nextUrl.pathname;
    console.log({ pathname })

    let slug = get_last_path_component(pathname);
    if (slug) {
        let dest = await getRequestContext().env.KV.get(slug);
        if (dest) {
            let ua = request.headers.get('user-agent');
            if(ua.includes('facebookexternalhit') || ua.includes('facebookcatalog')){
                try {
                    let data = await fetch(dest);
                    let html = await data.text();
                    return new Response(html, {
                        headers: {
                          "content-type": "text/html;charset=UTF-8",
                        },
                      });
                } catch (error) {
                    
                }
            } else {
                try {
                    let response = NextResponse.redirect(new URL(dest), { status: 301 })
                    response.headers.set('Cache-Control', 'public, s-maxage=864000');
                    return response;
                } catch (error) { }
            }
            
        }
    }
}

export const config = {
    matcher: [
        '/posts/:path*'
    ]
}


function get_last_path_component(pathname) {
    const regex = /\/([^/]+)\/?$/;
    const match = pathname.match(regex);

    if (match) {
        return match[1];
    } else {
        return null; // Return null if no match is found
    }
}
