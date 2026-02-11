/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AccountSetup from './pages/AccountSetup';
import Analytics from './pages/Analytics';
import ArticleDetail from './pages/ArticleDetail';
import Day from './pages/Day';
import FoodSystem from './pages/FoodSystem';
import Learn from './pages/Learn';
import Night from './pages/Night';
import Notes from './pages/Notes';
import Onboarding from './pages/Onboarding';
import Profile from './pages/Profile';
import RootGate from './pages/RootGate';
import SignIn from './pages/SignIn';
import StartMembership from './pages/StartMembership';
import SubscriptionSuccess from './pages/SubscriptionSuccess';
import Welcome from './pages/Welcome';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AccountSetup": AccountSetup,
    "Analytics": Analytics,
    "ArticleDetail": ArticleDetail,
    "Day": Day,
    "FoodSystem": FoodSystem,
    "Learn": Learn,
    "Night": Night,
    "Notes": Notes,
    "Onboarding": Onboarding,
    "Profile": Profile,
    "RootGate": RootGate,
    "SignIn": SignIn,
    "StartMembership": StartMembership,
    "SubscriptionSuccess": SubscriptionSuccess,
    "Welcome": Welcome,
}

export const pagesConfig = {
    mainPage: "Day",
    Pages: PAGES,
    Layout: __Layout,
};