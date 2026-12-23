from __future__ import annotations

import asyncio
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine

from alembic import context
from app.core.config import get_settings
from app.db.base import Base
from app.db.session import prepare_async_database_url
from app.modules.auth import models as _auth_models  # noqa: F401
from app.modules.goals import models as _goal_models  # noqa: F401
from app.modules.habits import models as _habit_models  # noqa: F401
from app.modules.journal import models as _journal_models  # noqa: F401
from app.modules.notifications import models as _notification_models  # noqa: F401
from app.modules.quit_tracker import models as _quit_models  # noqa: F401
from app.modules.settings import models as _settings_models  # noqa: F401
from app.modules.tasks import models as _task_models  # noqa: F401
from app.modules.timer import models as _timer_models  # noqa: F401

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _get_database_url() -> str:
    url, _ = prepare_async_database_url(get_settings().effective_database_url)
    return url


def run_migrations_offline() -> None:
    """Run migrations in offline SQL generation mode."""
    context.configure(
        url=_get_database_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Run migrations using SQLAlchemy 2.x async engine (compatible with Neon/Supabase SSL URLs)."""
    url, connect_args = prepare_async_database_url(get_settings().effective_database_url)
    kwargs: dict[str, object] = {"poolclass": pool.NullPool}
    if connect_args:
        kwargs["connect_args"] = connect_args

    connectable = create_async_engine(url, **kwargs)

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
