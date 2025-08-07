import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    // Authorization 헤더 포함
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    const authHeader = request.headers.get('authorization');
    if (authHeader) {
      headers['Authorization'] = authHeader;
    }
    
    const response = await fetch(`${BACKEND_URL}/api/${path}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('API Proxy Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    // FormData 처리를 위한 특별한 로직
    const contentType = request.headers.get('content-type');
    
    if (contentType && contentType.includes('multipart/form-data')) {
      // FormData인 경우: 원본 헤더와 바디를 그대로 전달
      const headers = Object.fromEntries(request.headers.entries());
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
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      // Authorization 헤더 포함
      const authHeader = request.headers.get('authorization');
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'POST',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    console.error('API Proxy Error:', error);
    console.error('Path:', path);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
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
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      // Authorization 헤더 포함
      const authHeader = request.headers.get('authorization');
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }
      
      const response = await fetch(`${BACKEND_URL}/api/${path}`, {
        method: 'PUT',
        headers,
        body,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    console.error('API Proxy Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const { proxy } = await params;
  const path = proxy.join('/');
  
  try {
    // Authorization 헤더 포함
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    const authHeader = request.headers.get('authorization');
    if (authHeader) {
      headers['Authorization'] = authHeader;
    }
    
    const response = await fetch(`${BACKEND_URL}/api/${path}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('API Proxy Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
} 