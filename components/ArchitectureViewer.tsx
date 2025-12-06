import React, { useState } from 'react';
import { Copy, Check, ChevronRight, Layers, Database, Code, Shield } from 'lucide-react';
import { ArchitectureSection } from '../types';

const SECTIONS: ArchitectureSection[] = [
  {
    id: 'arch',
    title: 'A) High-Level Architecture',
    content: `The Marketing Data Hub follows a modern **ELT (Extract, Load, Transform)** architecture designed for scalability and multi-tenancy.

**1. Extraction Layer (Airbyte / Custom Python):** 
Scheduled jobs fetch raw JSON data from APIs (Shopify, Meta, etc.).

**2. Data Lake / Raw Storage (S3 / GCS):** 
Raw data is saved as immutable JSON/Parquet files partitioned by \`source/client_id/date\`.

**3. Data Warehouse (Snowflake / BigQuery / PostgreSQL):** 
The central integration point.
*   **Raw Zone:** Tables mirroring the source JSON.
*   **Staging Zone:** Cleaned types, de-duplicated.
*   **Mart Zone:** Business-ready dimensional models (Star Schema).

**4. Transformation Engine (dbt):** 
SQL-based transformations to normalize currencies, map campaign names, and aggregate metrics.

**5. Serving Layer (FastAPI):** 
A Python API layer that queries the Warehouse and serves data to the Frontend via secure endpoints.`,
  },
  {
    id: 'modules',
    title: 'B) Module List',
    content: `To build the MVP, we require the following distinct modules:

*   **Ingestion Service (Python):** Handles API rate limits, retries, and pagination.
*   **Orchestrator (Airflow/Prefect):** Schedules the "Nightly Sync" and manages dependencies (don't transform until extraction succeeds).
*   **Transformation Core (dbt project):** Contains the business logic for standardizing "Spend" and "Revenue" across platforms.
*   **Identity Provider (Auth0 / AWS Cognito):** Manages user access and ensures Client A cannot query Client B's data (Row-Level Security).
*   **Frontend App (React + Vite):** The dashboard interface (this application).`,
  },
  {
    id: 'schema',
    title: 'C) Database Schema',
    language: 'sql',
    content: 'The schema uses a Star Schema approach for performant analytics.',
    code: `-- 1. Raw Data Table (JSONB for flexibility)
CREATE TABLE raw_integrations_data (
    id UUID PRIMARY KEY,
    client_id UUID,
    source_type VARCHAR(50), -- 'shopify', 'meta_ads'
    extraction_timestamp TIMESTAMP,
    raw_payload JSONB -- Full API response
);

-- 2. Normalized Fact Table: Daily Performance
CREATE TABLE fact_daily_performance (
    fact_id BIGSERIAL PRIMARY KEY,
    date_key DATE,
    client_id UUID REFERENCES dim_clients(id),
    channel_id VARCHAR(50), -- 'Facebook', 'Google'
    campaign_name VARCHAR(255),
    currency VARCHAR(3),
    
    -- Unified Metrics
    spend_amount DECIMAL(18,2), -- Normalized to client base currency
    impressions INT,
    clicks INT,
    conversions INT,
    revenue_amount DECIMAL(18,2)
);

-- 3. Client Dimension
CREATE TABLE dim_clients (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    base_currency VARCHAR(3) DEFAULT 'USD',
    timezone VARCHAR(50) DEFAULT 'UTC'
);`
  },
  {
    id: 'code-connector',
    title: 'D1) Python Connector (Shopify)',
    language: 'python',
    content: 'A robust extraction script handling pagination and error backoff.',
    code: `import requests
import time
from datetime import datetime

def fetch_shopify_orders(shop_url, access_token, since_date):
    """
    Fetches orders from Shopify Admin API with cursor-based pagination.
    """
    endpoint = f"https://{shop_url}/admin/api/2023-10/orders.json"
    headers = {"X-Shopify-Access-Token": access_token}
    params = {
        "status": "any",
        "created_at_min": since_date,
        "limit": 250
    }
    
    all_orders = []
    
    while True:
        try:
            response = requests.get(endpoint, headers=headers, params=params)
            
            if response.status_code == 429:
                # Rate limit hit, backoff
                time.sleep(int(response.headers.get('Retry-After', 2)))
                continue
                
            response.raise_for_status()
            data = response.json()
            
            orders = data.get('orders', [])
            all_orders.extend(orders)
            
            # Pagination logic (Shopify uses Link header for next page)
            link_header = response.headers.get('Link')
            if not link_header or 'rel="next"' not in link_header:
                break
                
            # Extract next page info (simplified for demo)
            # In production, parse the Link header URL properly
            params['page_info'] = "..." 
            
        except Exception as e:
            print(f"Error extracting data: {str(e)}")
            break
            
    return all_orders`
  },
  {
    id: 'code-transform',
    title: 'D2) Normalization Logic',
    language: 'python',
    content: 'Python function to map raw API fields to our Unified Schema.',
    code: `def normalize_performance_data(raw_record, source_type):
    """
    Maps disparate source fields to the Unified Schema.
    """
    normalized = {
        "date": None,
        "spend": 0.0,
        "impressions": 0,
        "clicks": 0,
        "revenue": 0.0
    }
    
    if source_type == 'meta_ads':
        normalized['date'] = raw_record.get('date_start')
        normalized['spend'] = float(raw_record.get('spend', 0))
        normalized['impressions'] = int(raw_record.get('impressions', 0))
        normalized['clicks'] = int(raw_record.get('clicks', 0))
        # Meta often reports conversion value as 'action_values' list
        actions = raw_record.get('action_values', [])
        normalized['revenue'] = sum(
            float(a['value']) for a in actions if a['action_type'] == 'purchase'
        )
        
    elif source_type == 'shopify':
        # Shopify data usually aggregated from raw orders before this step
        normalized['date'] = raw_record.get('created_at')[:10]
        normalized['revenue'] = float(raw_record.get('total_price', 0))
        # Shopify has no 'spend', 'impressions', 'clicks' naturally
        
    return normalized`
  },
  {
    id: 'code-api',
    title: 'D3) API Endpoint (FastAPI)',
    language: 'python',
    content: 'Endpoint for the Frontend to consume aggregated data.',
    code: `from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

app = FastAPI()

@app.get("/api/v1/analytics/aggregated")
def get_aggregated_performance(
    client_id: str,
    start_date: str,
    end_date: str,
    db: Session = Depends(get_db)
):
    """
    Returns total spend and revenue grouped by channel.
    """
    # SQL: SELECT channel, SUM(spend), SUM(revenue) ... GROUP BY channel
    results = db.query(
        FactPerformance.channel_id,
        func.sum(FactPerformance.spend_amount).label("total_spend"),
        func.sum(FactPerformance.revenue_amount).label("total_revenue")
    ).filter(
        FactPerformance.client_id == client_id,
        FactPerformance.date_key >= start_date,
        FactPerformance.date_key <= end_date
    ).group_by(FactPerformance.channel_id).all()
    
    return {
        "client_id": client_id,
        "period": f"{start_date} to {end_date}",
        "data": [
            {
                "channel": row.channel_id,
                "spend": row.total_spend,
                "revenue": row.total_revenue,
                "roas": row.total_revenue / row.total_spend if row.total_spend > 0 else 0
            } 
            for row in results
        ]
    }`
  }
];

const ArchitectureViewer = () => {
  const [activeTab, setActiveTab] = useState(SECTIONS[0].id);
  const [copied, setCopied] = useState('');

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 2000);
  };

  const activeSection = SECTIONS.find(s => s.id === activeTab) || SECTIONS[0];

  return (
    <div className="flex h-full bg-slate-50">
      {/* Sub-sidebar for sections */}
      <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Technical Spec</h2>
          <p className="text-xs text-slate-500 mt-1">Proposed Implementation</p>
        </div>
        <div className="py-2">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveTab(section.id)}
              className={`w-full text-left px-4 py-3 text-sm font-medium border-l-4 transition-colors ${
                activeTab === section.id
                  ? 'border-blue-500 text-blue-700 bg-blue-50'
                  : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {section.title.split(')')[1] || section.title}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{activeSection.title}</h1>
          <div className="h-1 w-20 bg-blue-500 rounded-full mb-6"></div>

          <div className="prose prose-slate max-w-none text-slate-700 mb-8 whitespace-pre-wrap">
            {activeSection.content}
          </div>

          {activeSection.code && (
            <div className="bg-slate-900 rounded-xl overflow-hidden shadow-xl border border-slate-800">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="ml-2 text-xs text-slate-400 font-mono uppercase">
                    {activeSection.language || 'text'}
                  </span>
                </div>
                <button
                  onClick={() => handleCopy(activeSection.code!)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {copied === activeSection.code ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto code-scroll">
                <code className="text-sm font-mono text-blue-100">
                  {activeSection.code}
                </code>
              </pre>
            </div>
          )}

          {activeTab === 'arch' && (
             <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="flex items-center font-semibold text-yellow-800 mb-2">
                   <Shield size={18} className="mr-2"/> Production Considerations
                </h3>
                <ul className="list-disc list-inside text-sm text-yellow-900 space-y-1">
                   <li><strong>Security:</strong> Encrypt API keys in DB (AES-256). Use strict Row Level Security (RLS) for client data isolation.</li>
                   <li><strong>Privacy:</strong> Hash PII (emails/phones) before storage to comply with GDPR/CCPA.</li>
                   <li><strong>Scalability:</strong> Use incremental extraction (cursors) to avoid fetching full history nightly.</li>
                   <li><strong>Monitoring:</strong> Alert on "Zero Rows Extracted" or schema drift.</li>
                </ul>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArchitectureViewer;