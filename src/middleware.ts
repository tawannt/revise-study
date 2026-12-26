import { createHash, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'

const cacheControl = { 'Cache-Control': 'private, no-store' }

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

// Run on every path, including the public question data and built assets.
export const config = { runtime: 'nodejs' }

export function middleware(request: NextRequest) {
  const username = process.env.REVISE_AUTH_USERNAME
  const password = process.env.REVISE_AUTH_PASSWORD

  if (!username || !password || username.includes(':')) {
    return new NextResponse('Revise login is not configured.', { status: 503, headers: cacheControl })
  }

  const supplied = request.headers.get('authorization')?.match(/^Basic\s+(\S+)$/i)?.[1]
  const expected = Buffer.from(`${username}:${password}`, 'utf8').toString('base64')

  if (!supplied || !timingSafeEqual(digest(supplied), digest(expected))) {
    return new NextResponse('Sign in to Revise.', {
      status: 401,
      headers: { ...cacheControl, 'WWW-Authenticate': 'Basic realm="Revise", charset="UTF-8"' },
    })
  }

  const response = NextResponse.next()
  response.headers.set('Cache-Control', cacheControl['Cache-Control'])
  return response
}
