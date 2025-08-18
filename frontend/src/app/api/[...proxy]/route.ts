import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

// 공통 헤더 생성 함수
function createHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }
  
  return headers;
}

// 공통 에러 처리 함수
function handleError(error: unknown, path: string) {
  return NextResponse.json(
    { error: 'Internal Server Error' },
    { status: 500 }
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    const headers = createHeaders(request);
    
    const response = await fetch(`${BACKEND_URL}/api/${path}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return handleError(error, path);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    const contentType = request.headers.get('content-type');
    
    if (contentType && contentType.includes('multipart/form-data')) {
      // FormData인 경우: 원본 헤더와 바디를 그대로 전달
      const headers = new Headers(request.headers);
      const body = await request.arrayBuffer();
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'POST',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // JSON인 경우: 일반적인 처리
      const body = await request.text();
      const headers = createHeaders(request);
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'POST',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    return handleError(error, path);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    const contentType = request.headers.get('content-type');
    
    if (contentType && contentType.includes('multipart/form-data')) {
      const headers = Object.fromEntries(request.headers.entries());
      const body = await request.arrayBuffer();
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'PUT',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      const body = await request.text();
      const headers = createHeaders(request);
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'PUT',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    return handleError(error, path);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    const headers = createHeaders(request);
    
    const response = await fetch(`${BACKEND_URL}/api/${path}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return handleError(error, path);
  }
} 