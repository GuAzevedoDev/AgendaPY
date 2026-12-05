"""valor_pago com centavos

A coluna era Integer e arredondava os centavos no Postgres (R$ 75,50 virava 76).
Passa para Numeric(10,2); os valores ja gravados continuam iguais.

Revision ID: c4e7a1b92d35
Revises: 90806ee41272
Create Date: 2026-12-05 00:40:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'c4e7a1b92d35'
down_revision = '90806ee41272'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('agendamentos') as batch_op:
        batch_op.alter_column(
            'valor_pago',
            existing_type=sa.Integer(),
            type_=sa.Numeric(10, 2),
            existing_nullable=True,
            postgresql_using='valor_pago::numeric(10,2)',
        )


def downgrade():
    # Volta para inteiro: os centavos sao arredondados
    with op.batch_alter_table('agendamentos') as batch_op:
        batch_op.alter_column(
            'valor_pago',
            existing_type=sa.Numeric(10, 2),
            type_=sa.Integer(),
            existing_nullable=True,
            postgresql_using='round(valor_pago)::integer',
        )
