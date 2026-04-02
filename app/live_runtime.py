import os
from dashboard_api import app as dashboard_app

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    dashboard_app.run(host="0.0.0.0", port=port)