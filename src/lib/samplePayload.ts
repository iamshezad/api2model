/** Demo payload loaded only via About → Try with sample data, or `?demo=1`. */
export const SAMPLE_JSON = `{
  "user": {
    "id": 1042,
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "active": true,
    "roles": ["admin", "editor"],
    "profile": {
      "title": "Product Engineer",
      "location": "London",
      "joinedAt": "2024-03-12T10:00:00Z"
    }
  },
  "orders": [
    {
      "id": "ord_901",
      "total": 129.5,
      "currency": "USD",
      "items": [
        {
          "sku": "KB-01",
          "name": "Mechanical Keyboard",
          "qty": 1,
          "price": 89.5
        },
        {
          "sku": "MS-04",
          "name": "Wireless Mouse",
          "qty": 2,
          "price": 20
        }
      ]
    }
  ],
  "meta": {
    "requestId": "req_7f3a",
    "generatedAt": "2026-07-22T12:00:00Z"
  }
}`;

export const DEMO_QUERY = "demo";
export const DEMO_URL = `https://api2model.vercel.app/?${DEMO_QUERY}=1`;
