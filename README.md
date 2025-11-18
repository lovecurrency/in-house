# HP Gas Cylinder Booking API

A REST API built with FastAPI and PostgreSQL for booking HP Gas cylinders.

## Features

- Customer registration and management
- Gas cylinder booking system
- Multiple cylinder types support (Domestic 14.2kg, Domestic 5kg, Commercial 19kg)
- Booking status tracking (Pending, Confirmed, Delivered, Cancelled)
- RESTful API with automatic OpenAPI documentation

## Technology Stack

- **Backend Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Validation**: Pydantic
- **Server**: Uvicorn

## Prerequisites

- Python 3.9+
- PostgreSQL 12+
- pip

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd in-house
```

2. Create and activate virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. Create PostgreSQL database:
```bash
createdb hpgas_booking
# Or using psql:
# psql -U postgres -c "CREATE DATABASE hpgas_booking;"
```

## Database Setup

The application uses SQLAlchemy ORM and will automatically create tables on first run.

### Environment Variables

Edit `.env` file with your configuration:

```
DATABASE_URL=postgresql://user:password@localhost:5432/hpgas_booking
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Running the API

Start the development server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API Base URL: http://localhost:8000
- Interactive API docs (Swagger UI): http://localhost:8000/docs
- Alternative API docs (ReDoc): http://localhost:8000/redoc

## API Endpoints

### Customer Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/customers/` | Register a new customer |
| GET | `/api/customers/{customer_id}` | Get customer by customer ID |
| GET | `/api/customers/consumer/{consumer_number}` | Get customer by consumer number |
| GET | `/api/customers/` | List all customers (paginated) |

### Booking Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings/` | Create a new booking |
| GET | `/api/bookings/{booking_id}` | Get booking by booking ID |
| GET | `/api/bookings/customer/{customer_id}` | Get all bookings for a customer |
| GET | `/api/bookings/consumer/{consumer_number}` | Get bookings by consumer number |
| GET | `/api/bookings/` | List all bookings (with optional status filter) |
| PUT | `/api/bookings/{booking_id}` | Update booking status/details |
| DELETE | `/api/bookings/{booking_id}` | Cancel a booking |

## API Usage Examples

### 1. Register a Customer

```bash
curl -X POST "http://localhost:8000/api/customers/" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "9876543210",
    "address": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "consumer_number": "1234567890"
  }'
```

### 2. Create a Booking

```bash
curl -X POST "http://localhost:8000/api/bookings/" \
  -H "Content-Type: application/json" \
  -d '{
    "consumer_number": "1234567890",
    "cylinder_type": "domestic_14.2kg",
    "quantity": 1,
    "delivery_address": "123 Main Street",
    "delivery_city": "Mumbai",
    "delivery_state": "Maharashtra",
    "delivery_pincode": "400001",
    "phone": "9876543210",
    "notes": "Deliver in evening"
  }'
```

### 3. Get Booking Details

```bash
curl -X GET "http://localhost:8000/api/bookings/{booking_id}"
```

### 4. Update Booking Status

```bash
curl -X PUT "http://localhost:8000/api/bookings/{booking_id}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "confirmed"
  }'
```

### 5. Cancel Booking

```bash
curl -X DELETE "http://localhost:8000/api/bookings/{booking_id}"
```

## Cylinder Types and Pricing

| Cylinder Type | Code | Price (INR) |
|--------------|------|-------------|
| Domestic 14.2 kg | `domestic_14.2kg` | ₹1,103.00 |
| Domestic 5 kg | `domestic_5kg` | ₹703.00 |
| Commercial 19 kg | `commercial_19kg` | ₹2,355.00 |

## Booking Status

- `pending`: Booking created, awaiting confirmation
- `confirmed`: Booking confirmed by distributor
- `delivered`: Cylinder delivered to customer
- `cancelled`: Booking cancelled

## Database Schema

### Customers Table
- `id`: Primary key
- `customer_id`: Unique customer identifier (HPGAS + UUID)
- `name`: Customer name
- `email`: Email address (unique)
- `phone`: Phone number
- `address`: Full address
- `city`: City
- `state`: State
- `pincode`: 6-digit pincode
- `consumer_number`: HP Gas consumer number (unique)
- `created_at`: Registration timestamp
- `updated_at`: Last update timestamp

### Bookings Table
- `id`: Primary key
- `booking_id`: Unique booking identifier (BK + UUID)
- `customer_id`: Reference to customer
- `consumer_number`: Consumer number
- `cylinder_type`: Type of cylinder
- `quantity`: Number of cylinders
- `status`: Booking status
- `delivery_address`: Delivery address
- `delivery_city`: City
- `delivery_state`: State
- `delivery_pincode`: Pincode
- `phone`: Contact phone
- `price`: Total price
- `booking_date`: Booking creation date
- `expected_delivery_date`: Expected delivery date
- `delivered_date`: Actual delivery date
- `notes`: Additional notes
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

## Development

### Running Tests
```bash
pytest
```

### Database Migrations

For production, use Alembic for database migrations:

```bash
# Initialize Alembic
alembic init alembic

# Create a migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## Production Deployment

1. Set secure environment variables
2. Use a production-grade WSGI server (Gunicorn with Uvicorn workers)
3. Set up proper CORS origins
4. Enable HTTPS
5. Use connection pooling for database
6. Set up monitoring and logging

Example production command:
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Security Considerations

- Always use HTTPS in production
- Secure the `SECRET_KEY` environment variable
- Implement rate limiting
- Add authentication/authorization as needed
- Validate and sanitize all inputs (Pydantic handles this)
- Use prepared statements (SQLAlchemy ORM handles this)

## License

MIT License

## Support

For issues and questions, please open an issue in the repository.
