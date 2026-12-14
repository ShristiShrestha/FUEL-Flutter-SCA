# Deploying to GitHub Pages

The dashboard is a static site. [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) runs on every push to the **`dashboard`** branch that touches `dashboard/`, `data/` or the workflow (or when started by hand from the Actions tab, choosing the `dashboard` branch). It installs `dashboard/requirements.txt`, runs `dashboard/build_data.py` against `data/Supplement Data.zip`, and publishes `dashboard/site` to:

**`https://shristishrestha.github.io/FUEL-Flutter-SCA/`**

All paths in the site are relative, so it works under any repo sub-path with no base-path setting.

> The workflow expects **this project folder (`tosem-fuel-flutter-sca/`) to be the repository root**. If you put several projects in one repo instead, move the workflow to that repo's `.github/workflows/` and prefix the paths (`tosem-fuel-flutter-sca/dashboard/...`, `tosem-fuel-flutter-sca/data/**`).

## 1. First deploy (one time)

### Create the repo and push

```bash
cd tosem-fuel-flutter-sca
git checkout -b dashboard        # this repo deploys from the dashboard branch, not main
git add .
git commit -m "Add supplementary data dashboard"
git push -u origin dashboard
```

`.gitignore` keeps the generated `dashboard/site/data/` and `dashboard/site/files/` out of git; CI regenerates them. `data/Supplement Data.zip` **is** committed (CI needs it; it is under GitHub's 100 MB file limit).

### On GitHub

- [ ] **Repo visibility:** Pages on a **private** repo needs a paid plan (Pro / Team / Enterprise). On a free account, make the repo public. The published site is public either way.
- [ ] **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**. (If it is left on *Deploy from a branch*, GitHub runs its own Jekyll build instead, which fails with `No such file or directory … /docs`.)
- [ ] **Settings → Environments → `github-pages` → Deployment branches and tags:** add a rule for **`dashboard`**. By default this environment only accepts the default branch, so without the rule the deploy job fails with "Branch is not allowed to deploy".
- [ ] **Actions → Deploy dashboard to GitHub Pages:** if the first push ran before Pages was enabled, select **Run workflow** to start it again.
- [ ] Wait for both jobs (`build`, `deploy`) to finish, then open the URL shown on the `deploy` job.

## 2. Before every push

- [ ] Rebuild and check locally (from the workspace root):
  ```bash
  ./dashboards.sh build tosem-fuel-flutter-sca
  ./dashboards.sh serve tosem-fuel-flutter-sca   # http://localhost:8603/
  ```
- [ ] Click through each section; open the browser console and check there are no errors.
- [ ] If you changed the shared kit, run `0__dashboard-kit/sync-kit.sh` and commit the updated `dashboard/site/assets/`.
- [ ] If you added a Python package, add it to the root `requirements.txt` and re-run `sync-kit.sh` so `dashboard/requirements.txt` matches.

## 3. After deploying

- [ ] The page loads at the Pages URL, every tab renders, and the **Download data (.zip)** button works.
- [ ] Check one PDF link and one image under the sub-path (confirms relative paths).
- [ ] Toggle dark mode and open a chart's **Table** view.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Page shows "Could not load data" | `build_data.py` didn't run or failed. Check the `build` job log. |
| `deploy` job: "Branch is not allowed to deploy" | Add the branch under Settings → Environments → `github-pages`. |
| 404 at the Pages URL | Pages source isn't set to **GitHub Actions**, or the first deploy hasn't finished. |
| Workflow didn't run after a push | Only pushes that change `dashboard/`, `data/` or the workflow trigger it. Use **Run workflow** to start it by hand. |
