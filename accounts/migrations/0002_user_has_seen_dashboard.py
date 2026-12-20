from django.db import migrations, models


def mark_existing_users_as_returning(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    User.objects.all().update(has_seen_dashboard=True)


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='user',
            name='has_seen_dashboard',
            field=models.BooleanField(default=False),
        ),
        migrations.RunPython(
            mark_existing_users_as_returning,
            migrations.RunPython.noop,
        ),
    ]