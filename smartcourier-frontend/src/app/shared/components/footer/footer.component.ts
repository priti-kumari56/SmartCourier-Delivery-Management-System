import { Component } from '@angular/core';
import { LucideAngularModule, Package, Github, Twitter, Linkedin, Facebook } from 'lucide-angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <footer class="bg-secondary text-white pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <!-- Brand -->
          <div class="col-span-1 md:col-span-1">
            <div class="flex items-center gap-2 mb-6">
              <div class="bg-primary p-2 rounded-lg">
                <lucide-icon [name]="Package" class="text-white w-5 h-5"></lucide-icon>
              </div>
              <span class="text-2xl font-bold tracking-tight">Parcel<span class="text-primary">X</span></span>
            </div>
            <p class="text-slate-400 leading-relaxed mb-6">
              Empowering global commerce through intelligent logistics and supply chain excellence.
            </p>
            <div class="flex space-x-4">
              <a href="#" class="text-slate-400 hover:text-white transition-colors"><lucide-icon [name]="Facebook" class="w-5 h-5"></lucide-icon></a>
              <a href="#" class="text-slate-400 hover:text-white transition-colors"><lucide-icon [name]="Twitter" class="w-5 h-5"></lucide-icon></a>
              <a href="#" class="text-slate-400 hover:text-white transition-colors"><lucide-icon [name]="Linkedin" class="w-5 h-5"></lucide-icon></a>
            </div>
          </div>

          <!-- Services -->
          <div>
            <h4 class="text-lg font-bold mb-6">Services</h4>
            <ul class="space-y-4 text-slate-400">
              <li><a href="#" class="hover:text-primary transition-colors">Express Parcel</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Warehousing</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Full Truckload</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">International</a></li>
            </ul>
          </div>

          <!-- Company -->
          <div>
            <h4 class="text-lg font-bold mb-6">Company</h4>
            <ul class="space-y-4 text-slate-400">
              <li><a href="#" class="hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Careers</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Partners</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Blog</a></li>
            </ul>
          </div>

          <!-- Support -->
          <div>
            <h4 class="text-lg font-bold mb-6">Get in Touch</h4>
            <ul class="space-y-4 text-slate-400">
              <li><a href="#" class="hover:text-primary transition-colors">Help Center</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">Contact Us</a></li>
              <li><a href="#" class="hover:text-primary transition-colors">API Docs</a></li>
            </ul>
          </div>
        </div>
        
        <div class="pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          <p>© 2024 ParcelX Logistics. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  readonly Package = Package;
  readonly Facebook = Facebook;
  readonly Twitter = Twitter;
  readonly Linkedin = Linkedin;
}
