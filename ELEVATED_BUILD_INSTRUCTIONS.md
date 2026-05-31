# Manual Build Instructions (Elevated Permissions)

If the automatic build fails due to permission errors (symlinks), follow these steps:

1.  Click the **Start** button.
2.  Type `PowerShell`.
3.  Right-click **Windows PowerShell** and select **Run as Administrator**.
4.  Copy and paste the following commands (one by one):

```powershell
# Navigate to the project directory
cd "c:\Users\kondw\Desktop\repos\smile-enterprise-pos"

# Run the distribution build
npm run dist
```

5.  Once finished, your installer will be in the `dist-electron` folder.
