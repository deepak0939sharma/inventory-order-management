from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from . import models, schemas


# ---------- Products ----------
def create_product(db: Session, data: schemas.ProductCreate) -> models.Product:
    # Business rule: SKU must be unique.
    if db.query(models.Product).filter(models.Product.sku == data.sku).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A product with SKU '{data.sku}' already exists.",
        )
    product = models.Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def list_products(db: Session) -> list[models.Product]:
    return db.query(models.Product).order_by(models.Product.id).all()


def get_product(db: Session, product_id: int) -> models.Product:
    product = db.get(models.Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product


def update_product(
    db: Session, product_id: int, data: schemas.ProductUpdate
) -> models.Product:
    product = get_product(db, product_id)
    updates = data.model_dump(exclude_unset=True)
    # Re-check SKU uniqueness if it's being changed.
    if "sku" in updates and updates["sku"] != product.sku:
        clash = (
            db.query(models.Product)
            .filter(models.Product.sku == updates["sku"])
            .first()
        )
        if clash:
            raise HTTPException(
                status_code=409,
                detail=f"A product with SKU '{updates['sku']}' already exists.",
            )
    for key, value in updates.items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int) -> None:
    product = get_product(db, product_id)
    db.delete(product)
    db.commit()


# ---------- Customers ----------
def create_customer(db: Session, data: schemas.CustomerCreate) -> models.Customer:
    # Business rule: email must be unique.
    if (
        db.query(models.Customer)
        .filter(models.Customer.email == data.email)
        .first()
    ):
        raise HTTPException(
            status_code=409,
            detail=f"A customer with email '{data.email}' already exists.",
        )
    customer = models.Customer(name=data.name, email=data.email)
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


def list_customers(db: Session) -> list[models.Customer]:
    return db.query(models.Customer).order_by(models.Customer.id).all()


def get_customer(db: Session, customer_id: int) -> models.Customer:
    customer = db.get(models.Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")
    return customer


# ---------- Orders ----------
def create_order(db: Session, data: schemas.OrderCreate) -> models.Order:
    """Create an order, validating stock and reducing inventory atomically.

    Business rules enforced here:
      * The customer must exist.
      * Every product in the order must exist.
      * Stock must be sufficient for each line item — otherwise the whole
        order is rejected (orders cannot be created with insufficient stock).
      * On success, product stock is reduced automatically.
    """
    get_customer(db, data.customer_id)  # 404 if missing

    # Collapse duplicate product lines so stock checks see the true total.
    requested: dict[int, int] = {}
    for item in data.items:
        requested[item.product_id] = requested.get(item.product_id, 0) + item.quantity

    order = models.Order(customer_id=data.customer_id, status="confirmed")
    total = Decimal("0")

    for product_id, qty in requested.items():
        product = db.get(models.Product, product_id)
        if not product:
            raise HTTPException(
                status_code=404, detail=f"Product {product_id} not found."
            )
        # Inventory validation: reject if stock is insufficient.
        if product.stock < qty:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"Insufficient stock for '{product.name}' (SKU {product.sku}): "
                    f"requested {qty}, available {product.stock}."
                ),
            )
        product.stock -= qty  # automatic stock reduction
        line_total = product.price * qty
        total += line_total
        order.items.append(
            models.OrderItem(
                product_id=product.id,
                quantity=qty,
                unit_price=product.price,
            )
        )

    order.total_amount = total
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def list_orders(db: Session) -> list[models.Order]:
    return db.query(models.Order).order_by(models.Order.id.desc()).all()


def get_order(db: Session, order_id: int) -> models.Order:
    order = db.get(models.Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    return order
