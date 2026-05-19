import asyncio
import httpx

async def test_ghostcrowd():
    print("Testing GhostCrowd...")
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8000") as client:
        # 1. Apply
        payload = {
            "merchant_id": "test-merchant",
            "name": "Gordon Ramsay",
            "email": "gordon@ramsay.com",
            "instagram_handle": "@gordonramsay"
        }
        res = await client.post("/api/ghostcrowd/apply", json=payload)
        print("Apply:", res.status_code, res.json())
        
        # Wait a bit for background audit to complete
        await asyncio.sleep(2)
        
        # 2. List
        res2 = await client.get("/api/ghostcrowd/test-merchant/applications")
        print("List:", res2.status_code, len(res2.json()), "applications")
        if res2.status_code == 200 and len(res2.json()) > 0:
            print("First App Audit Report:", res2.json()[0].get("audit_report"))

async def test_table_calling():
    print("\nTesting Table Calling...")
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8000") as client:
        payload = {
            "merchant_id": "test-merchant",
            "table_number": 4,
            "request_type": "waiter"
        }
        res = await client.post("/api/table/request", json=payload)
        print("Request:", res.status_code, res.json() if res.status_code == 201 else res.text)

async def test_dietary():
    print("\nTesting Dietary Guardian...")
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8000") as client:
        payload = {
            "merchant_id": "test-merchant",
            "customer_id": "test-customer",
            "order_items": [{"id": "1", "name": "Pizza", "price": 100}]
        }
        res = await client.post("/api/dietary/kot-inject", json=payload)
        print("KOT Inject:", res.status_code, res.json() if res.status_code == 200 else res.text)

async def main():
    await test_table_calling()
    await test_dietary()
    await test_ghostcrowd()

if __name__ == "__main__":
    asyncio.run(main())
