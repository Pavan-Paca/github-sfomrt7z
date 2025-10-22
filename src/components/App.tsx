@@ .. @@
           <div className="flex items-center space-x-2">
             <div className="relative">
               <User size={16} className={darkMode ? 'text-gray-400' : 'text-gray-600'} />
               <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
             </div>
             <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
-              {user.name}
+              {user.email?.split('@')[0]}
             </span>
           </div>
           <button