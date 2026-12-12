import { Routes, Route } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import Home from "../pages/Home";
import Category from "../pages/Category";
import ArticleDetail from "../pages/ArticleDetail";
import Search from "../pages/Search";
import Saved from "../pages/Saved";
import NotFound from "../pages/NotFound";
import LatestNewsPage from "../pages/LatestNews";
import AuthorPage from "../pages/Author";
import AccountPage from "../pages/Account";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/tin-moi-nhat.htm" element={<LatestNewsPage />} />

        <Route
          path="/category/:slug"
          element={<Category />}
        />

        <Route
          path="/article/:id"
          element={<ArticleDetail />}
        />

        <Route
          path="/tac-gia/:slug"
          element={<AuthorPage />}
        />

        <Route
          path = "search"
          element={<Search />}
        />

        <Route
          path = "saved"
          element={<Saved />}
        />

        <Route path="/tai-khoan" element={<AccountPage />} />
        <Route path="/tai-khoan/:tab" element={<AccountPage />} />

        <Route
          path = "*"
          element={<NotFound />}
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;