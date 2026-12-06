// src/studio/icons.js - Lucide Icon Registry for Celebration Studio 2.0 Pro

import { 
  createIcons,
  Sparkles, Palette, Music, Image, Heart, HeartCrack, Calendar, Lock, Share2, Save, Eye, 
  Compass, BookOpen, Wand2, Sliders, CheckCircle2, RotateCcw, UploadCloud, 
  GripVertical, Play, Square, Volume2, VolumeX, Smartphone, Tablet, Monitor, 
  ChevronDown, ChevronRight, ChevronLeft, Copy, ExternalLink, X, Plus, Trash2, ArrowRight, ArrowLeft,
  ArrowDown, ArrowUpRight,
  Sparkle, ShieldCheck, HelpCircle, Layers, Check, Camera, Moon, Sun, Grid,
  Gem, Landmark, Cake, Mail, Key, RefreshCw, Globe, MessageCircle, Zap, MoreHorizontal,
  AlertCircle, PartyPopper, Flame, Link2, MousePointerClick, Star, Clock, HeartHandshake, Quote, BadgeCheck,
  Flower2, CreditCard, Receipt, Ticket, Settings, Activity, TrendingUp, Terminal, Unlock,
  Accessibility, Search, IndianRupee, BadgePercent, Database, Server, LogOut, Ban, AlertTriangle, BarChart3,
  ShoppingBag, ShoppingCart, Tag, Gift, Percent, Minus, User
} from 'lucide';

export const STUDIO_ICONS = {
  Sparkles, Palette, Music, Image, Heart, HeartCrack, Calendar, Lock, Share2, Save, Eye, 
  Compass, BookOpen, Wand2, Sliders, CheckCircle2, RotateCcw, UploadCloud, 
  GripVertical, Play, Square, Volume2, VolumeX, Smartphone, Tablet, Monitor, 
  ChevronDown, ChevronRight, ChevronLeft, Copy, ExternalLink, X, Plus, Trash2, ArrowRight, ArrowLeft,
  ArrowDown,
  Sparkle, ShieldCheck, HelpCircle, Layers, Check, Camera, Moon, Sun, Grid,
  Gem, Landmark, Cake, Mail, Key, RefreshCw, Globe, MessageCircle, Zap, MoreHorizontal,
  AlertCircle, PartyPopper, Flame, ArrowUpRight, Link2, MousePointerClick, Star, Clock, HeartHandshake, Quote, BadgeCheck,
  Flower2, CreditCard, Receipt, Ticket, Settings, Activity, TrendingUp, Terminal, Unlock,
  Accessibility, Search, IndianRupee, BadgePercent, Database, Server, LogOut, Ban, AlertTriangle, BarChart3,
  ShoppingBag, ShoppingCart, Tag, Gift, Percent, Minus, User
};

export function renderStudioIcons(root = document) {
  if (typeof window === 'undefined' || !root) return;
  try {
    createIcons({
      icons: STUDIO_ICONS,
      nameAttr: 'data-lucide',
      attrs: {
        'stroke-width': '2',
        class: 'lucide-icon'
      },
      root
    });
  } catch (err) {
    console.warn('Lucide icon rendering error:', err);
  }
}
